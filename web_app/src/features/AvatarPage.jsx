import React, { useEffect, useState, useCallback } from "react";
import {
  BarVisualizer,
  DisconnectButton,
  RoomAudioRenderer,
  RoomContext,
  VideoTrack,
  VoiceAssistantControlBar,
  useVoiceAssistant,
} from "@livekit/components-react";
import { Room, RoomEvent } from "livekit-client";
import { AnimatePresence, motion } from "framer-motion";
import TranscriptionView from "./avatar/TranscriptionView.jsx";
import FlashCardContainer from "./avatar/FlashCardContainer.jsx";
import QuizContainer from "./avatar/QuizContainer.jsx";

function onDeviceFailure(error) {
  console.error(error);
  alert(
    "Error acquiring camera or microphone permissions. Please make sure you grant the necessary permissions in your browser and reload the tab"
  );
}

function AgentVisualizer() {
  const { state: agentState, videoTrack, audioTrack } = useVoiceAssistant();

  if (videoTrack) {
    return (
      <div className="w-full max-w-[720px] aspect-[9/16] sm:aspect-[3/4] lg:aspect-video rounded-2xl overflow-hidden bg-black shadow-xl border border-white/5">
        <VideoTrack trackRef={videoTrack} className="w-full h-full object-cover" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-[720px] h-[260px] rounded-2xl border border-white/5 bg-slate-950/40 flex items-center justify-center px-6">
      <BarVisualizer
        state={agentState}
        barCount={5}
        trackRef={audioTrack}
        className="w-full"
        options={{ minHeight: 24 }}
      />
    </div>
  );
}

function ControlBar({ onConnectButtonClicked }) {
  const { state: agentState } = useVoiceAssistant();

  return (
    <div className="flex items-center justify-center gap-2 bg-slate-900/80 px-4 py-2 rounded-full border border-white/10 shadow-lg">
      <AnimatePresence>
        {agentState === "disconnected" ? (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="uppercase px-4 py-1.5 bg-white text-black rounded-full text-xs font-semibold tracking-wide"
            onClick={onConnectButtonClicked}
          >
            Start a conversation
          </motion.button>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.3 }}
            className="flex items-center gap-2"
          >
            <VoiceAssistantControlBar controls={{ leave: false }} />
            <DisconnectButton>
              <span className="text-sm font-semibold">×</span>
            </DisconnectButton>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SimpleVoiceAssistant({ onConnectButtonClicked }) {
  const { state: agentState } = useVoiceAssistant();

  return (
    <>
      <AnimatePresence mode="wait">
        {agentState === "disconnected" ? (
          <motion.div
            key="disconnected"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3, ease: [0.09, 1.04, 0.245, 1.055] }}
            className="grid items-center justify-center h-full"
          >
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              className="uppercase px-4 py-2 bg-white text-black rounded-md"
              onClick={onConnectButtonClicked}
            >
              Start a conversation
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            key="connected"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: [0.09, 1.04, 0.245, 1.055] }}
            className="flex flex-col items-center gap-4 w-full"
          >
            <div className="w-full flex justify-center">
              <AgentVisualizer />
              <div className="absolute bottom-4 right-4">
                <ControlBar onConnectButtonClicked={onConnectButtonClicked} />
              </div>
              <FlashCardContainer />
              <QuizContainer />
            </div>
            <TranscriptionView />
            <RoomAudioRenderer />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function AvatarHeader() {
  const { state: agentState } = useVoiceAssistant();
  if (agentState !== "disconnected") return null;

  return (
    <div className="w-full text-center space-y-1 pb-1">
      <p className="text-[11px] uppercase tracking-[0.35em] text-white/50">
        Live from Jantar Mantar
      </p>
      <h1 className="text-white text-xl font-semibold">
        Jantar Mantar Avatar Guide
      </h1>
      <p className="text-slate-300 text-xs max-w-2xl mx-auto">
        Talk to the Tavus avatar guide powered by the Jantar Mantar knowledge base.
        Your microphone will be used when the conversation starts.
      </p>
    </div>
  );
}

export default function AvatarPage() {
  const [room] = useState(() => new Room());
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    room.on(RoomEvent.MediaDevicesError, onDeviceFailure);

    return () => {
      room.off(RoomEvent.MediaDevicesError, onDeviceFailure);
      room.disconnect();
    };
  }, [room]);

  const onConnectButtonClicked = useCallback(async () => {
    try {
      setConnecting(true);
      setError(null);

      const response = await fetch(
        "http://localhost:4000/api/connection-details"
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "Failed to fetch connection details");
      }

      await room.connect(data.serverUrl, data.participantToken);
      await room.localParticipant.setMicrophoneEnabled(true);
    } catch (err) {
      console.error("Error connecting to LiveKit:", err);
      setError(err.message || "Failed to connect to avatar");
    } finally {
      setConnecting(false);
    }
  }, [room]);

  return (
    <main className="h-screen w-full bg-slate-900 flex justify-center py-4 px-4 overflow-hidden">
      <div className="w-full h-full rounded-3xl border border-white/10 bg-[var(--lk-bg,#030712)]/90 shadow-2xl backdrop-blur-xl p-4 sm:p-8 flex flex-col">
        <RoomContext.Provider value={room}>
          <div
            data-lk-theme="default"
            className="w-full flex-1 flex flex-col items-center gap-2 overflow-hidden relative"
          >
            <AvatarHeader />
            {error && (
              <div className="text-xs text-red-400 bg-red-900/40 px-3 py-2 rounded">
                {error}
              </div>
            )}
            {connecting && (
              <div className="text-xs text-slate-300">
                Connecting to avatar…
              </div>
            )}
            <div className="relative w-full flex-1 flex flex-col items-center gap-4 overflow-hidden pt-1">
              <SimpleVoiceAssistant onConnectButtonClicked={onConnectButtonClicked} />
            </div>
          </div>
        </RoomContext.Provider>
      </div>
    </main>
  );
}


