import os
from dotenv import load_dotenv

from livekit.agents import Agent, AgentServer, AgentSession, JobContext, cli ,inference
from livekit.plugins import google, tavus, silero

import logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("gemini-tavus-agent")

load_dotenv()

server = AgentServer()

@server.rtc_session()
async def entrypoint(ctx: JobContext):
    gemini_api_key = os.getenv("GOOGLE_API_KEY")

    session = AgentSession(
        llm=google.realtime.RealtimeModel(
            model="gemini-2.5-flash-native-audio-preview-09-2025",
            api_key=gemini_api_key,
            voice="Puck",
            temperature=0.8,
            instructions="You are a helpful and patient assistant."
        ),
        resume_false_interruption=False,
    )

    persona_id = os.getenv("TAVUS_PERSONA_ID")
    replica_id = os.getenv("TAVUS_REPLICA_ID")
    tavus_avatar = tavus.AvatarSession(persona_id=persona_id, replica_id=replica_id)
    await tavus_avatar.start(session, room=ctx.room)

    # Start the agent session; agent waits for avatar to join
    await session.start(
        agent=Agent(instructions="Talk to me!"),
        room=ctx.room,
    )

    await session.generate_reply(instructions="say hello to the user")


if __name__ == "__main__":
    cli.run_app(server)
