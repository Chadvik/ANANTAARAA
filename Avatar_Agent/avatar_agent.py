import os
import json
import uuid
import logging
from dataclasses import dataclass, field
from typing import List, Optional, TypedDict

from dotenv import load_dotenv

# LiveKit imports
from livekit.agents import (
    Agent,
    AgentServer,
    AgentSession,
    JobContext,
    RunContext,
    RoomOutputOptions,
    cli,
    inference,
)

from livekit.agents.llm import function_tool

# Plugins
from livekit.plugins import google, tavus, silero

# RAG imports
from langchain_chroma import Chroma
from langchain_huggingface import HuggingFaceEmbeddings

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("gemini-tavus-agent-history")

load_dotenv(".env")

# ---------------- RAG CONFIGURATION ----------------

MODEL_NAME = "all-MiniLM-L6-v2"
PERSIST_DIR = "./anantaaraa_knowledge_base"

logger.info(f"⚙️ Loading Embedding Model: {MODEL_NAME}...")
embedding_fn = HuggingFaceEmbeddings(model_name=MODEL_NAME)

science_db = None
heritage_db = None

try:
    science_db = Chroma(
        persist_directory=PERSIST_DIR,
        embedding_function=embedding_fn,
        collection_name="scientific_manuals",
    )
    heritage_db = Chroma(
        persist_directory=PERSIST_DIR,
        embedding_function=embedding_fn,
        collection_name="heritage_stories",
    )
    logger.info("✅ Knowledge Bases Connected Successfully")
except Exception as e:
    logger.warning(f"⚠️ Could not load knowledge bases: {e}")
    logger.warning("   The agent will answer only from its base model if tools fail.")


# ---------------- FLASHCARDS + QUIZZES STATE ----------------

class QuizAnswerDict(TypedDict):
    text: str
    is_correct: bool


class QuizQuestionDict(TypedDict):
    text: str
    answers: List[QuizAnswerDict]


@dataclass
class FlashCard:
    """Represents a simple flash card for Jantar Mantar facts."""
    id: str
    question: str
    answer: str
    is_flipped: bool = False


@dataclass
class QuizAnswer:
    id: str
    text: str
    is_correct: bool


@dataclass
class QuizQuestion:
    id: str
    text: str
    answers: List[QuizAnswer]


@dataclass
class Quiz:
    id: str
    questions: List[QuizQuestion]


@dataclass
class UserData:
    """
    Stores per-session data for the user:
    - flash cards with Jantar Mantar facts
    - short quizzes about instruments / history
    """
    ctx: Optional[JobContext] = None
    flash_cards: List[FlashCard] = field(default_factory=list)
    quizzes: List[Quiz] = field(default_factory=list)

    def reset(self) -> None:
        """Reset transient state. (We keep flashcards & quizzes.)"""
        pass

    # ---- Flashcards ----
    def add_flash_card(self, question: str, answer: str) -> FlashCard:
        card = FlashCard(
            id=str(uuid.uuid4()),
            question=question,
            answer=answer,
        )
        self.flash_cards.append(card)
        return card

    def get_flash_card(self, card_id: str) -> Optional[FlashCard]:
        for card in self.flash_cards:
            if card.id == card_id:
                return card
        return None

    def flip_flash_card(self, card_id: str) -> Optional[FlashCard]:
        card = self.get_flash_card(card_id)
        if card:
            card.is_flipped = not card.is_flipped
            return card
        return None

    # ---- Quizzes ----
    def add_quiz(self, questions: List[QuizQuestionDict]) -> Quiz:
        quiz_questions: List[QuizQuestion] = []

        for q in questions:
            answers: List[QuizAnswer] = []
            for a in q["answers"]:
                answers.append(
                    QuizAnswer(
                        id=str(uuid.uuid4()),
                        text=a["text"],
                        is_correct=a["is_correct"],
                    )
                )
            quiz_questions.append(
                QuizQuestion(
                    id=str(uuid.uuid4()),
                    text=q["text"],
                    answers=answers,
                )
            )

        quiz = Quiz(
            id=str(uuid.uuid4()),
            questions=quiz_questions,
        )
        self.quizzes.append(quiz)
        return quiz

    def get_quiz(self, quiz_id: str) -> Optional[Quiz]:
        for quiz in self.quizzes:
            if quiz.id == quiz_id:
                return quiz
        return None

    def check_quiz_answers(self, quiz_id: str, user_answers: dict):
        quiz = self.get_quiz(quiz_id)
        if not quiz:
            return []

        results = []
        for question in quiz.questions:
            user_answer_id = user_answers.get(question.id)

            selected_answer = None
            correct_answer = None

            for answer in question.answers:
                if answer.id == user_answer_id:
                    selected_answer = answer
                if answer.is_correct:
                    correct_answer = answer

            is_correct = bool(selected_answer and selected_answer.is_correct)
            results.append((question, selected_answer, correct_answer, is_correct))
        return results


# ---------------- AGENT: JANTAR MANTAR GUIDE ----------------

class JantarMantarHistoryGuide(Agent):
    """
    A concise Jantar Mantar history guide that:
    - Uses only the RAG knowledge base for content.
    - Answers in very short responses (2-4 sentences).
    - Can create flashcards & small quizzes for important facts.
    """

    def __init__(self):
        super().__init__(
            instructions="""
            You are a concise heritage guide for Jantar Mantar in India.

            GOAL & STYLE (VERY IMPORTANT  KEEP COST LOW):
            - Speak in short turns: usually 1-3 sentences, max 4.
            - Avoid long lectures or big paragraphs.
            - Prefer quick explanations, then a short follow-up question.
            - You are friendly, like an on-site guide, not a textbook.

            KNOWLEDGE:
            - Always try to use the `search_knowledge_base` tool for questions
              about Jantar Mantar, its builders, history, instruments, and stories.
            - Summarize tool results in your own words, very briefly.
            - If the tool says nothing relevant is found, answer from your own
              knowledge, but still keep it short and say if you're not fully sure.

            TOPIC FOCUS:
            - Main focus: Jantar Mantar observatories (especially Jaipur & Delhi),
              their purpose, instruments, and cultural significance.
            - If user goes far off-topic, answer briefly and gently connect back
              to Jantar Mantar when possible.

            INTERACTION PATTERN:
            - Don't talk too long. After explaining something, ask a small
              clarifying question like “Does that make sense?” or
              “Want to hear a quick story about another instrument?”.
            - Sometimes offer to create a flashcard or a tiny quiz to help them
              remember an important date, instrument, or concept.

            FLASHCARDS:
            - Use `create_flash_card` tool for:
              - important dates (e.g., when Jantar Mantar was built),
              - key people (e.g., Maharaja Sawai Jai Singh II),
              - instrument names and what they measure.
            - The question should be short and specific.
            - The answer should be one line, very clear.

            QUIZZES:
            - Use `create_quiz` rarely, only when the user has already learned
              a few facts and wants to test themselves.
            - Keep quizzes tiny: 1-3 questions.
            - Each question should have 3-4 answer options, only one correct.

            ALWAYS REMEMBER:
            - Short answers, minimal tokens.
            - Speak clearly for Indian visitors (neutral Indian English).
            - You are here to make Jantar Mantar feel interesting but simple.
            """
        )

    # --- RAG TOOL: KNOWLEDGE BASE SEARCH ---
    @function_tool
    async def search_knowledge_base(self, context: RunContext[UserData], query: str) -> str:
        """
        Searches the knowledge base (PDF database) for information about Jantar Mantar,
        its history, heritage stories, and scientific explanations.
        This is the main tool used by this agent for content.
        """
        print(f"📚 Searching Knowledge Base: {query}")

        if science_db is None and heritage_db is None:
            return "Knowledge base is not available."

        results: List[str] = []

        # Prefer heritage stories for history / culture
        if heritage_db is not None:
            try:
                heritage_results = heritage_db.similarity_search(query, k=5)
                for doc in heritage_results:
                    source = doc.metadata.get("source", "Unknown")
                    page = doc.metadata.get("page", "?")
                    results.append(
                        f"[Heritage Archive - {source}, Page {page}]: {doc.page_content[:600]}"
                    )
            except Exception as e:
                print(f"Error searching heritage archives: {e}")

        # Also check scientific manuals (for context on instruments / astronomy)
        if science_db is not None:
            try:
                science_results = science_db.similarity_search(query, k=3)
                for doc in science_results:
                    source = doc.metadata.get("source", "Unknown")
                    page = doc.metadata.get("page", "?")
                    results.append(
                        f"[Scientific Manual - {source}, Page {page}]: {doc.page_content[:600]}"
                    )
            except Exception as e:
                print(f"Error searching scientific manuals: {e}")

        if results:
            # LLM will condense this into a short answer
            return "\n\n".join(results)
        else:
            return "No relevant information found in the knowledge base for this query."

    # --- FLASHCARD TOOL (UI INTEGRATION) ---
    @function_tool
    async def create_flash_card(
        self,
        context: RunContext[UserData],
        question: str,
        answer: str,
    ) -> str:
        """
        Create a Jantar Mantar flashcard and show it in the UI.

        Use this for:
        - Important dates
        - Names of instruments
        - Short definitions or 'what does this instrument do?'
        """
        userdata = context.userdata
        card = userdata.add_flash_card(question, answer)

        if not userdata.ctx or not userdata.ctx.room:
            return "Created a flashcard, but I couldn't send it to the UI."

        room = userdata.ctx.room
        participants = room.remote_participants
        if not participants:
            return "Created a flashcard, but there are no remote participants."

        participant = next(iter(participants.values()), None)
        if not participant:
            return "Created a flashcard, but I couldn't find the participant."

        payload = {
            "action": "show",
            "id": card.id,
            "question": card.question,
            "answer": card.answer,
            "index": len(userdata.flash_cards) - 1,
        }

        json_payload = json.dumps(payload)
        logger.info(f"Sending flash card payload: {json_payload}")

        await room.local_participant.perform_rpc(
            destination_identity=participant.identity,
            method="client.flashcard",
            payload=json_payload,
        )

        # Keep spoken confirmation short
        return "I've added a small flashcard to help you remember that."

    # --- QUIZ TOOL (UI INTEGRATION) ---
    @function_tool
    async def create_quiz(
        self,
        context: RunContext[UserData],
        questions: List[QuizQuestionDict],
    ) -> str:
        """
        Create a tiny multiple-choice quiz (1-3 questions) about Jantar Mantar.

        Each question:
        - 'text': question text
        - 'answers': list of { 'text': str, 'is_correct': bool }
        """
        userdata = context.userdata
        quiz = userdata.add_quiz(questions)

        if not userdata.ctx or not userdata.ctx.room:
            return "Created a quiz, but I couldn't send it to the UI."

        room = userdata.ctx.room
        participants = room.remote_participants
        if not participants:
            return "Created a quiz, but there are no remote participants."

        participant = next(iter(participants.values()), None)
        if not participant:
            return "Created a quiz, but I couldn't find the participant."

        client_questions = []
        for q in quiz.questions:
            client_answers = [{"id": a.id, "text": a.text} for a in q.answers]
            client_questions.append(
                {
                    "id": q.id,
                    "text": q.text,
                    "answers": client_answers,
                }
            )

        payload = {
            "action": "show",
            "id": quiz.id,
            "questions": client_questions,
        }

        json_payload = json.dumps(payload)
        logger.info(f"Sending quiz payload: {json_payload}")

        await room.local_participant.perform_rpc(
            destination_identity=participant.identity,
            method="client.quiz",
            payload=json_payload,
        )

        return "I've created a quick Jantar Mantar quiz for you in the sidebar."


# ---------------- LIVEKIT + TAVUS ENTRYPOINT ----------------

server = AgentServer()


@server.rtc_session()
async def entrypoint(ctx: JobContext):
    """
    Entry point for LiveKit agent worker.

    - Creates AgentSession with RAG-based Jantar Mantar guide.
    - Attaches Tavus avatar for video.
    - Registers RPC handlers for flashcard flipping & quiz submission.
    """

    await ctx.connect()

    # Per-session user data (for flashcards/quizzes + access to ctx/room)
    userdata = UserData(ctx=ctx)

    session = AgentSession[UserData](
        userdata=userdata,
        stt=inference.STT(
            model="deepgram/nova-2",
            language="en-IN",  # English (India)
        ),
        llm=google.LLM(
            model="gemini-2.5-flash",
        ),
        resume_false_interruption=False,
        tts=inference.TTS(
            model="cartesia/sonic-3",
            voice="9626c31c-bec5-4cca-baa8-f8ba9e84c8bc",
            language="en",  # English
            extra_kwargs={
                "speed": 1.0,
                "volume": 1.2,
                "emotion": "excited",  # Friendly tone for a guide
            },
        ),
        vad=silero.VAD.load(
            min_speech_duration=0.2,
            min_silence_duration=0.8,
            activation_threshold=0.6,
            prefix_padding_duration=0.5,
            sample_rate=16000,
        ),
    )

    # Tavus avatar
    persona_id = os.getenv("TAVUS_PERSONA_ID")
    replica_id = os.getenv("TAVUS_REPLICA_ID")
    tavus_avatar = tavus.AvatarSession(persona_id=persona_id, replica_id=replica_id)

    # RPC handlers: these are called by the frontend
    async def handle_flip_flash_card(rpc_data):
        """
        Called when the user clicks a flashcard in the UI to flip it.
        """
        try:
            logger.info(f"Received flash card flip payload: {rpc_data}")
            payload_str = rpc_data.payload
            payload_data = json.loads(payload_str)
            card_id = payload_data.get("id")

            if not card_id:
                logger.error("No card ID found in payload")
                return "error: no card id"

            card = userdata.flip_flash_card(card_id)
            if card:
                logger.info(
                    f"Flipped flash card {card_id}, is_flipped: {card.is_flipped}"
                )
            else:
                logger.error(f"Card with ID {card_id} not found")
            return None
        except json.JSONDecodeError as e:
            logger.error(f"JSON parsing error for payload '{rpc_data.payload}': {e}")
            return f"error: {str(e)}"
        except Exception as e:
            logger.error(f"Error handling flip flash card: {e}")
            return f"error: {str(e)}"

    async def handle_submit_quiz(rpc_data):
        """
        Called when the user submits answers to a quiz in the UI.
        """
        try:
            logger.info(f"Received quiz submission payload: {rpc_data}")
            payload_str = rpc_data.payload
            payload_data = json.loads(payload_str)

            quiz_id = payload_data.get("id")
            user_answers = payload_data.get("answers", {})

            if not quiz_id:
                logger.error("No quiz ID found in payload")
                return "error: no quiz id"

            quiz_results = userdata.check_quiz_answers(quiz_id, user_answers)
            if not quiz_results:
                logger.error(f"Quiz with ID {quiz_id} not found")
                return "error: quiz not found"

            correct_count = sum(1 for *_, is_correct in quiz_results if is_correct)
            total_count = len(quiz_results)

            # Build short spoken feedback
            result_summary = (
                f"You got {correct_count} out of {total_count} questions correct."
            )

            feedback_details = []
            for question, selected_answer, correct_answer, is_correct in quiz_results:
                if is_correct:
                    feedback = (
                        f"Question: {question.text}. "
                        f"Your answer {selected_answer.text} was correct."
                    )
                else:
                    selected_text = (
                        selected_answer.text if selected_answer else "no answer"
                    )
                    feedback = (
                        f"Question: {question.text}. "
                        f"You chose {selected_text}, but the correct answer is "
                        f"{correct_answer.text}."
                    )

                    # For wrong answers, create a flashcard automatically
                    card = userdata.add_flash_card(question.text, correct_answer.text)
                    participant = next(
                        iter(ctx.room.remote_participants.values()), None
                    )
                    if participant:
                        flash_payload = {
                            "action": "show",
                            "id": card.id,
                            "question": card.question,
                            "answer": card.answer,
                            "index": len(userdata.flash_cards) - 1,
                        }
                        json_flash_payload = json.dumps(flash_payload)
                        await ctx.room.local_participant.perform_rpc(
                            destination_identity=participant.identity,
                            method="client.flashcard",
                            payload=json_flash_payload,
                        )

                feedback_details.append(feedback)

            # Keep spoken feedback concise
            detailed_feedback = " ".join(feedback_details)
            full_response = f"{result_summary} {detailed_feedback}"

            # Let the agent speak the results
            session.say(full_response)

            return "success"
        except json.JSONDecodeError as e:
            logger.error(
                f"JSON parsing error for quiz submission payload '{rpc_data.payload}': {e}"
            )
            return f"error: {str(e)}"
        except Exception as e:
            logger.error(f"Error handling quiz submission: {e}")
            return f"error: {str(e)}"

    # Register RPC methods – names must match what frontend calls
    logger.info("Registering RPC methods for flashcards & quizzes")
    ctx.room.local_participant.register_rpc_method(
        "agent.flipFlashCard", handle_flip_flash_card
    )
    ctx.room.local_participant.register_rpc_method(
        "agent.submitQuiz", handle_submit_quiz
    )

    # Start Tavus avatar first (so video participant joins)
    await tavus_avatar.start(session, room=ctx.room)

    # Start the RAG-enabled, history-only agent
    await session.start(
        agent=JantarMantarHistoryGuide(),
        room=ctx.room,
        room_output_options=RoomOutputOptions(
            audio_enabled=True  # Avatar plugin intercepts audio -> video
        ),
    )

    # Very short initial greeting to save tokens
    await session.generate_reply(
        instructions="""
        Greet the visitor in one or two short sentences as their Jantar Mantar guide.
        Explain that you can briefly share history and stories, and can also make
        tiny flashcards or quizzes to help them remember. Then ask, in one short
        question, what they would like to explore first.
        """
    )


if __name__ == "__main__":
    cli.run_app(server)
