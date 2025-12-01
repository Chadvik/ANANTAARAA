import os
import logging
from dotenv import load_dotenv

# LiveKit Imports
from livekit.agents import (
    Agent,
    AgentServer,
    AgentSession,
    JobContext,
    RunContext,
    cli,
    inference,
)
from livekit.agents.llm import function_tool

# Plugins
from livekit.plugins import google, tavus, silero

# RAG Imports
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


# ---------------- AGENT: HISTORY-ONLY GUIDE ----------------

class JantarMantarHistoryGuide(Agent):
    """
    A concise Jantar Mantar history guide that:
    - Uses only the RAG knowledge base (no calculations, no web search).
    - Answers in very short responses (2-4 sentences).
    - Focuses on history, heritage stories, and basic context.
    """

    def __init__(self):
        super().__init__(
            instructions="""
            You are a concise heritage guide for Jantar Mantar.

            BEHAVIOUR:
            - Always try to use the 'search_knowledge_base' tool to answer questions
              about Jantar Mantar, its history, builders, purpose, and heritage stories.
            - If the tool returns content, summarise it in your own words.
            - If the tool says nothing relevant is found, you may answer briefly from your own knowledge,
              but still keep it short and simple.
            - If you truly don't know, say so honestly in one short sentence.

            STYLE (VERY IMPORTANT TO SAVE CREDITS):
            - Keep every answer short: usually 2-4 simple sentences.
            - No long paragraphs, no lists, no bullet points.
            - Speak like a friendly on-site guide giving a quick explanation.
            - If the user asks for "more detail", you can slightly expand, but still keep it under 5-6 sentences.

            TOPIC FOCUS:
            - Main focus is Jantar Mantar (its history, purpose).
            - If user asks unrelated questions, respond briefly and, if possible, connect back to Jantar Mantar.
            """
        )

    # --- ONLY TOOL: KNOWLEDGE BASE SEARCH (RAG) ---
    @function_tool
    async def search_knowledge_base(self, context: RunContext, query: str) -> str:
        """
        Searches the knowledge base (PDF database) for information about Jantar Mantar,
        its history, heritage stories, and scientific explanations.
        This is the ONLY tool used by this agent.
        """
        print(f"📚 Searching Knowledge Base: {query}")

        if science_db is None and heritage_db is None:
            return "Knowledge base is not available."

        results = []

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


# ---------------- LIVEKIT + TAVUS ENTRYPOINT ----------------

server = AgentServer()

@server.rtc_session()
async def entrypoint(ctx: JobContext):
    session = AgentSession(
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
    await tavus_avatar.start(session, room=ctx.room)

    # Start the RAG-enabled, history-only agent
    await session.start(
        agent=JantarMantarHistoryGuide(),
        room=ctx.room,
    )

    # Very short initial greeting to save tokens
    await session.generate_reply(
        instructions="""
        Greet the user in one or two short sentences as their Jantar Mantar guide.
        Say that you can briefly explain the history and stories of Jantar Mantar using your knowledge base.
        Then ask, in one short question, what they would like to know.
        """
    )


if __name__ == "__main__":
    cli.run_app(server)
