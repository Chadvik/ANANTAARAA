import os
from dotenv import load_dotenv

from livekit.agents import Agent, AgentServer, AgentSession, JobContext, cli ,inference
from livekit.plugins import google, tavus, silero

import logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("gemini-tavus-agent")

load_dotenv(".env")

server = AgentServer()

@server.rtc_session()
async def entrypoint(ctx: JobContext):
    gemini_api_key = os.getenv("GOOGLE_API_KEY")

    session = AgentSession(
        stt=inference.STT(
            model="deepgram/nova-2",
            language="en-IN"  # English
        ),
        
        llm=google.LLM(
            model="gemini-2.5-flash"
        ),
        resume_false_interruption=False,

        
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

    persona_id = os.getenv("TAVUS_PERSONA_ID")
    replica_id = os.getenv("TAVUS_REPLICA_ID")
    tavus_avatar = tavus.AvatarSession(persona_id=persona_id, replica_id=replica_id)
    await tavus_avatar.start(session, room=ctx.room)

    # Start the agent session; agent waits for avatar to join
    await session.start(
        agent=Agent(instructions="""Greet the user warmly as their helpful guide. 
        Tell them you can help with understanding the concepts of the Jantar Mantar, 
        calculate things like Samrat Yantra dimensions, search the internet for current information, 
        or just have a friendly conversation. 
        Ask them what they'd like to learn about today."""),
        room=ctx.room,
    )

    await session.generate_reply(instructions="say hello to the user")


if __name__ == "__main__":
    cli.run_app(server)
