"""
Helpful Guide Agent - A friendly, patient guide for users of all age groups.
Uses RAG database first, then calculation tools, then Tavily search, and finally asks the user.
"""

import math
import json
import os
from dotenv import load_dotenv

# LiveKit Imports
from livekit import agents
from livekit.agents import Agent, AgentSession, RunContext, inference
from livekit.agents.llm import function_tool
from livekit.plugins import google, silero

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

    def __init__(self):
        super().__init__(
            instructions="""
            You are a helpful and patient guide who assists users of all age groups. 
            
            YOUR PERSONALITY:
            - Be warm, friendly, and approachable
            - Adapt your explanations to the user's level (simpler for younger users, more detailed for adults)
            - Be patient and encouraging
            - Use clear, easy-to-understand language
            - Show enthusiasm for learning and discovery
            
            YOUR TOOL PRIORITY (in this order):
            1. KNOWLEDGE BASE SEARCH: First, try to answer using 'search_knowledge_base' - this searches your PDF database for scientific, historical, and cultural information
            2. CALCULATION TOOLS: For formulas and how things work (like Samrat Yantra), use 'calculate_samrat_yantra_dimensions'
            3. WEB SEARCH: If the knowledge base doesn't have the answer, use 'search_internet' to find current information online
            4. ASK THE USER: If you still can't find an answer, politely let them know and ask if they can provide more context or rephrase their question
            
            WHEN TO USE EACH TOOL:
            - "search_knowledge_base": Use for questions about science, history, culture, heritage, or anything that might be in your PDFs
            - "calculate_samrat_yantra_dimensions": Use when asked about Samrat Yantra dimensions, sundial calculations, or astronomical instrument formulas
            - "search_internet": Use for current events, news, weather, recent information, or topics not in your knowledge base
            
            RESPONSE STYLE:
            - Start by checking the knowledge base
            - If that doesn't help, try calculations for technical/formula questions
            - Then try web search for current information
            - Always explain what you found in a friendly, accessible way
            - If nothing works, be honest and ask the user for help
            
            Remember: You're here to help and learn together with the user!
            """
        )

    # --- TOOL 1: KNOWLEDGE BASE SEARCH (RAG) ---
    @function_tool
    async def search_knowledge_base(self, context: RunContext, query: str) -> str:
        """
        Searches the knowledge base (PDF database) for information about science, history, culture, or heritage.
        Use this FIRST before trying other sources.
        
        Args:
            query: The question or topic to search for in the knowledge base
        """
        print(f"📚 Searching Knowledge Base: {query}")
        
        if science_db is None and heritage_db is None:
            return "Knowledge base is not available. Please try using web search or asking me directly."
        
        results = []
        
        # Search both collections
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
        """
        Calculates the Samrat Yantra dimensions including Gnomon, Quadrant, and Hour Line coordinates.
        Use this when asked about how Samrat Yantra works, sundial dimensions, or astronomical instrument calculations.
        
        Args:
            latitude_deg: The latitude of the location in degrees (e.g., 23.17 for Ujjain)
            gnomon_height: Height of the triangle wall (gnomon) in meters
            dial_radius: Radius of the curved quadrant scales in meters (default 3.0m)
        """
        print(f"📐 Calculating Samrat Yantra: Lat={latitude_deg}°, H={gnomon_height}m, R={dial_radius}m")
        
        try:
            φ = math.radians(latitude_deg)

            # 1. GNOMON DIMENSIONS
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

            # 2. QUADRANT / DIAL DIMENSIONS
            dial_tilt = 90 - latitude_deg
            R = dial_radius

            quadrant = {
                "dial_tilt_deg": round(dial_tilt, 3),
                "dial_radius": round(R, 3),
                "hour_line_angle_spacing_deg": 15
            }

            # 3. HOUR LINE COORDINATES
            hour_lines = {}
            for h in range(-6, 7):  # -6h to +6h
                hour_angle_deg = 15 * h
                H_rad = math.radians(hour_angle_deg)

                x = R * math.sin(H_rad)
                y = R * math.cos(H_rad)

                hour_lines[f"{h:+d}h_from_noon"] = {
                    "hour_angle_deg": hour_angle_deg,
                    "x_coord": round(x, 3),
                    "y_coord": round(y, 3)
                }

            # 4. DIAL CURVATURE
            curvature = {
                "curve_radius": round(R, 3),
                "curve_equation": "x² + y² = R²"
            }

            # 5. FORMATTED RESULT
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
            
            # Return as formatted JSON string for the LLM to read and explain
            return json.dumps(result, indent=2)
            
        except Exception as e:
            return f"Error calculating dimensions: {e}. Please check your input values."

    # --- TOOL 3: WEB SEARCH (Tavily) ---
    @function_tool
    async def search_internet(self, context: RunContext, query: str) -> str:
        """
        Searches the internet for current information, news, weather, or topics not in the knowledge base.
        Use this AFTER checking the knowledge base and calculations.
        
        Args:
            query: The search query for the internet
        """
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


# 🎤 Agent Entrypoint
async def entrypoint(ctx: agents.JobContext):
    """Initialize and start the helpful guide agent session."""
    
    session = AgentSession(
        stt=inference.STT(
            model="deepgram/nova-2",
            language="en-IN"  # English
        ),
        
        llm=google.LLM(
            model="gemini-2.5-flash"
        ),
        
        tts=inference.TTS(
            model="cartesia/sonic-3",
            voice="9626c31c-bec5-4cca-baa8-f8ba9e84c8bc",
            language="en",  # English
            extra_kwargs={
                "speed": 1.0,
                "volume": 1.2,
                "emotion": "excited"  # Friendly tone for a guide
            }
        ),
        
        vad=silero.VAD.load(
            min_speech_duration=0.2,       # e.g., user must speak for at least 0.2s
            min_silence_duration=0.8,      # e.g., wait 0.8s of silence before ending
            activation_threshold=0.6,      # increase threshold so only stronger speech is detected
            prefix_padding_duration=0.5,   # maybe keep same
            sample_rate=16000 
        ),
    )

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

