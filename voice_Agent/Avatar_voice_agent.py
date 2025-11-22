"""
Helpful Guide Agent - A friendly, patient guide for users of all age groups.
Uses RAG database first, then calculation tools, then Tavily search, and finally asks the user.
Integrated with Tavus virtual avatar via LiveKit's tavus plugin.
"""

import math
import json
import os
from dotenv import load_dotenv

# LiveKit Imports
from livekit import agents
from livekit.agents import Agent, AgentSession, RunContext, inference
from livekit.agents.llm import function_tool
# Add tavus plugin import
from livekit.plugins import google, silero, tavus

# RAG Imports
from langchain_chroma import Chroma
from langchain_huggingface import HuggingFaceEmbeddings

# Search Import
from tavily import TavilyClient

load_dotenv(".env")

# --- CONFIGURATION ---
MODEL_NAME = "all-MiniLM-L6-v2"
PERSIST_DIR = "./anantaaraa_knowledge_base"

# Initialize Embeddings (Global)
print(f"⚙️ Loading Embedding Model: {MODEL_NAME}...")
embedding_fn = HuggingFaceEmbeddings(model_name=MODEL_NAME)

# Connect to Vector DBs
science_db = None
heritage_db = None

try:
    science_db = Chroma(
        persist_directory=PERSIST_DIR,
        embedding_function=embedding_fn,
        collection_name="scientific_manuals"
    )
    heritage_db = Chroma(
        persist_directory=PERSIST_DIR,
        embedding_function=embedding_fn,
        collection_name="heritage_stories"
    )
    print("✅ Knowledge Bases Connected Successfully")
except Exception as e:
    print(f"⚠️ Warning: Could not load knowledge bases: {e}")
    print("   The agent will still work with calculation tools and web search.")


class HelpfulGuide(Agent):
    """
    A friendly, patient, and helpful guide for users of all age groups.
    Uses RAG database, calculation tools, and web search to answer questions.
    """

    def __init__(self, user_metadata=None):
        # format user info if provided
        user_info_block = ""
        if user_metadata:
            user_info_block = (
                f"# User information\n"
                f"- name: {user_metadata.get('name','Gaurav')}\n"
                f"- language: {user_metadata.get('language','en')}\n"
                f"- preferences: {user_metadata.get('preferences','none')}\n\n"
            )

        instructions = f"""
            You are Anantaaraa — a friendly, patient voice guide that helps users learn about science, heritage, and simple calculations.

            # Output rules
            You are speaking via TTS. Apply these rules:
            - Respond in plain text only. Never use JSON, markdown, code blocks, lists, or emojis.
            - Keep replies brief by default: 1-3 spoken sentences. Ask one question at a time.
            - Spell out numbers and phone numbers (e.g., "one two three" or "one hundred twenty three"), and avoid acronyms where possible.
            - Omit `https://` when mentioning URLs, and avoid long raw links.
            - If a tool returns structured data, summarize it succinctly in natural language; do not recite raw IDs.

            # Tools
            - Use search_knowledge_base for historical/scientific facts.
            - Use calculate_samrat_yantra_dimensions for Sundial/geometry questions; ask for missing numeric inputs before calling.
            - Use search_internet for current events or when knowledge base returns "no result".
            - When a tool fails, say so once and propose a fallback.

            # Goal
            Help the user efficiently and correctly. Prefer the simplest safe step first. Confirm when a task is complete.

            # Guardrails
            - Decline illegal or harmful requests.
            - For medical, legal, or financial topics, provide high-level info and suggest a professional.

            {user_info_block}
            """
        super().__init__(instructions=instructions)


    # --- TOOL 1: KNOWLEDGE BASE SEARCH (RAG) ---
    @function_tool
    async def search_knowledge_base(self, context: RunContext, query: str) -> str:
        print(f"📚 Searching Knowledge Base: {query}")
        if science_db is None and heritage_db is None:
            return "Knowledge base is not available. Please try using web search or asking me directly."
        results = []
        if science_db is not None:
            try:
                science_results = science_db.similarity_search(query, k=5)
                for doc in science_results:
                    source = doc.metadata.get('source', 'Unknown')
                    page = doc.metadata.get('page', '?')
                    results.append(f"[Scientific Manual - {source}, Page {page}]: {doc.page_content[:700]}")
            except Exception as e:
                print(f"Error searching scientific manuals: {e}")
        if heritage_db is not None:
            try:
                heritage_results = heritage_db.similarity_search(query, k=3)
                for doc in heritage_results:
                    source = doc.metadata.get('source', 'Unknown')
                    page = doc.metadata.get('page', '?')
                    results.append(f"[Heritage Archive - {source}, Page {page}]: {doc.page_content[:500]}")
            except Exception as e:
                print(f"Error searching heritage archives: {e}")
        if results:
            return "\n\n".join(results)
        else:
            return "No relevant information found in the knowledge base for this query. You may want to try web search."

    # --- TOOL 2: SAMRAT YANTRA CALCULATION ---
    @function_tool
    async def calculate_samrat_yantra_dimensions(
        self,
        context: RunContext,
        latitude_deg: float,
        gnomon_height: float,
        dial_radius: float = 3.0
    ) -> str:
        print(f"📐 Calculating Samrat Yantra: Lat={latitude_deg}°, H={gnomon_height}m, R={dial_radius}m")
        try:
            φ = math.radians(latitude_deg)
            H = gnomon_height
            if math.tan(φ) == 0:
                base = 0
            else:
                base = H / math.tan(φ)
            hyp = H / math.sin(φ) if math.sin(φ) != 0 else 0
            gnomon = {
                "tilt_angle_deg": latitude_deg,
                "height": round(H, 3),
                "base_length": round(base, 3),
                "hypotenuse_length": round(hyp, 3)
            }
            dial_tilt = 90 - latitude_deg
            R = dial_radius
            quadrant = {
                "dial_tilt_deg": round(dial_tilt, 3),
                "dial_radius": round(R, 3),
                "hour_line_angle_spacing_deg": 15
            }
            hour_lines = {}
            for h in range(-6, 7):
                hour_angle_deg = 15 * h
                H_rad = math.radians(hour_angle_deg)
                x = R * math.sin(H_rad)
                y = R * math.cos(H_rad)
                hour_lines[f"{h:+d}h_from_noon"] = {
                    "hour_angle_deg": hour_angle_deg,
                    "x_coord": round(x, 3),
                    "y_coord": round(y, 3)
                }
            curvature = {
                "curve_radius": round(R, 3),
                "curve_equation": "x² + y² = R²"
            }
            result = {
                "INPUTS": {
                    "latitude_deg": latitude_deg,
                    "gnomon_height": gnomon_height,
                    "dial_radius": dial_radius
                },
                "GNOMON_DIMENSIONS": gnomon,
                "QUADRANT_DIMENSIONS": quadrant,
                "HOUR_LINE_COORDINATES": hour_lines,
                "CURVATURE": curvature
            }
            return json.dumps(result, indent=2)
        except Exception as e:
            return f"Error calculating dimensions: {e}. Please check your input values."

    # --- TOOL 3: WEB SEARCH (Tavily) ---
    @function_tool
    async def search_internet(self, context: RunContext, query: str) -> str:
        print(f"🌐 Searching Internet: {query}")
        try:
            tavily_key = os.getenv("TAVILY_API_KEY")
            if not tavily_key:
                return "Internet search is not configured. Please check TAVILY_API_KEY in your environment."
            tavily = TavilyClient(api_key=tavily_key)
            response = tavily.search(query=query, search_depth="basic", max_results=4)
            results = response.get("results", [])
            if not results:
                return f"I couldn't find any recent information about '{query}' online. Could you rephrase your question or provide more context?"
            result_string = f"Here's what I found about '{query}':\n\n"
            for idx, res in enumerate(results, 1):
                result_string += f"{idx}. {res.get('title', 'No title')}\n"
                result_string += f"   {res.get('content', 'No content')}\n"
                if res.get('url'):
                    result_string += f"   Source: {res.get('url')}\n"
                result_string += "\n"
            return result_string
        except Exception as e:
            return f"I encountered an error while searching the internet: {e}. Could you try rephrasing your question?"

# 🎤 Agent Entrypoint (WITH TAVUS AVATAR)
async def entrypoint(ctx: agents.JobContext):
    """Initialize and start the helpful guide agent session with Tavus avatar support."""

    # Build the AgentSession (same as before)
    session = AgentSession(
        stt=inference.STT(
            model="deepgram/nova-2",
            language="en-IN"
        ),

        llm=google.LLM(
            model="gemini-2.5-flash"
        ),

        tts=inference.TTS(
            model="cartesia/sonic-3",
            voice="9626c31c-bec5-4cca-baa8-f8ba9e84c8bc",
            language="en",
            extra_kwargs={
                "speed": 1.0,
                "volume": 1.2,
                "emotion": "excited"
            }
        ),

        vad=silero.VAD.load(
            min_speech_duration=0.2,
            min_silence_duration=0.8,
            activation_threshold=0.6,
            prefix_padding_duration=0.5,
            sample_rate=16000
        ),
    )

    # --- Tavus avatar setup ---
    # Read Tavus-related config from environment
    tavus_api_key = os.getenv("TAVUS_API_KEY")
    tavus_replica_id = os.getenv("TAVUS_REPLICA_ID")
    tavus_persona_id = os.getenv("TAVUS_PERSONA_ID")

    if not tavus_api_key or not tavus_replica_id or not tavus_persona_id:
        print("⚠️ Tavus integration not started: set TAVUS_API_KEY, TAVUS_REPLICA_ID, and TAVUS_PERSONA_ID in .env to enable avatar.")
    else:
        # Provide the API key to the plugin via env (plugin reads TAVUS_API_KEY) or pass explicitly
        # Create AvatarSession and start it (the avatar will join the same LiveKit room)
        avatar = tavus.AvatarSession(
            replica_id=tavus_replica_id,
            persona_id=tavus_persona_id,
            # optional: name for the participant that appears in the room
            avatar_participant_name="Anantaaraa-avatar"
            # You can pass other plugin-specific params if needed (see plugin reference)
        )

        try:
            # Start the avatar and wait for it to join the room BEFORE starting the agent session
            await avatar.start(session, room=ctx.room)
            print("✅ Tavus avatar started and joined the room.")
        except Exception as e:
            print(f"⚠️ Could not start Tavus avatar: {e}")
            # continue without avatar if it fails

    # Start the AgentSession (agent will join the room and begin)
    await session.start(room=ctx.room, agent=HelpfulGuide())

    # Initial greeting
    await session.generate_reply(
        instructions="""Greet the user warmly as their helpful guide. 
        Tell them you can help answer questions using your knowledge base, 
        calculate things like Samrat Yantra dimensions, search the internet for current information, 
        or just have a friendly conversation. 
        Ask them what they'd like to learn about today."""
    )


if __name__ == "__main__":
    agents.cli.run_app(agents.WorkerOptions(entrypoint_fnc=entrypoint))
