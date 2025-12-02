import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useRoomContext, useVoiceAssistant } from "@livekit/components-react";
import FlashCard from "./FlashCard";

export default function FlashCardContainer() {
  const [flashCards, setFlashCards] = useState([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(null);
  const [isVisible, setIsVisible] = useState(false);
  const room = useRoomContext();
  const { agent } = useVoiceAssistant();

  useEffect(() => {
    if (!room) return;

    const playPop = () => {
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.value = 660;
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      } catch (e) {
        console.warn("flashcard pop sound failed", e);
      }
    };

    const handleShowFlashCard = async (data) => {
      try {
        if (!data || data.payload === undefined) {
          console.error("Invalid RPC data received:", data);
          return "Error: Invalid RPC data format";
        }

        const payload =
          typeof data.payload === "string" ? JSON.parse(data.payload) : data.payload;

        if (payload.action === "show") {
          playPop();
          const newCard = {
            id: payload.id,
            question: payload.question,
            answer: payload.answer,
            isFlipped: false,
          };

          setFlashCards((prev) => {
            const exists = prev.some((card) => card.id === newCard.id);
            if (exists) {
              return prev.map((card) => (card.id === newCard.id ? newCard : card));
            }
            return [...prev, newCard];
          });

          setCurrentCardIndex(
            payload.index !== undefined ? payload.index : flashCards.length
          );
          setIsVisible(true);
        } else if (payload.action === "flip") {
          setFlashCards((prev) =>
            prev.map((card) =>
              card.id === payload.id ? { ...card, isFlipped: !card.isFlipped } : card
            )
          );
        } else if (payload.action === "hide") {
          setIsVisible(false);
        }

        return "Success";
      } catch (error) {
        console.error("Error processing flash card data:", error);
        return "Error: " + (error instanceof Error ? error.message : String(error));
      }
    };

    room.localParticipant.registerRpcMethod("client.flashcard", handleShowFlashCard);

    return () => {
      room.localParticipant.unregisterRpcMethod("client.flashcard");
    };
  }, [room, flashCards.length]);

  const handleFlip = async (id) => {
    try {
      if (agent && room) {
        const result = await room.localParticipant.performRpc({
          destinationIdentity: agent.identity,
          method: "agent.flipFlashCard",
          payload: JSON.stringify({ id }),
        });
        console.log("RPC flip result:", result);

        setFlashCards((prev) =>
          prev.map((card) =>
            card.id === id ? { ...card, isFlipped: !card.isFlipped } : card
          )
        );
      }
    } catch (error) {
      console.error("Error flipping card:", error);
    }
  };

  const currentCard =
    currentCardIndex !== null && flashCards[currentCardIndex]
      ? flashCards[currentCardIndex]
      : null;

  return (
    <AnimatePresence>
      {isVisible && currentCard && (
        <motion.div
          initial={{ opacity: 0, x: 40, y: 0 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, x: 40, y: 0 }}
          className="absolute right-2 md:right-6 top-10 w-80 bg-[#020617] border border-white/10 p-4 rounded-2xl shadow-2xl z-40 text-white"
        >
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-[#FDE68A]">Flash Card</h2>
            <button
              onClick={() => setIsVisible(false)}
              className="text-gray-400 hover:text-white"
            >
              ×
            </button>
          </div>

          <FlashCard card={currentCard} onFlip={handleFlip} />

          {flashCards.length > 1 && (
            <div className="flex justify-between mt-4 text-sm">
              <button
                onClick={() =>
                  setCurrentCardIndex((prev) =>
                    prev !== null ? Math.max(0, prev - 1) : 0
                  )
                }
                disabled={currentCardIndex === 0}
                className="px-3 py-1 bg-blue-600 rounded disabled:opacity-50"
              >
                Previous
              </button>
              <span>
                {(currentCardIndex ?? 0) + 1} / {flashCards.length}
              </span>
              <button
                onClick={() =>
                  setCurrentCardIndex((prev) =>
                    prev !== null
                      ? Math.min(flashCards.length - 1, prev + 1)
                      : 0
                  )
                }
                disabled={currentCardIndex === flashCards.length - 1}
                className="px-3 py-1 bg-blue-600 rounded disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}


