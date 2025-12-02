import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useRoomContext, useVoiceAssistant } from "@livekit/components-react";
import Quiz from "./Quiz";

export default function QuizContainer() {
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(null);
  const [isVisible, setIsVisible] = useState(false);
  const [quizId, setQuizId] = useState(null);
  const [selectedAnswers, setSelectedAnswers] = useState({});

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
        osc.frequency.value = 880;
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      } catch (e) {
        console.warn("quiz pop sound failed", e);
      }
    };

    const handleShowQuiz = async (data) => {
      try {
        if (!data || data.payload === undefined) {
          console.error("Invalid RPC data received:", data);
          return "Error: Invalid RPC data format";
        }

        const payload =
          typeof data.payload === "string" ? JSON.parse(data.payload) : data.payload;

        if (payload.action === "show") {
          playPop();
          setSelectedAnswers({});
          setQuizId(payload.id);
          setQuestions(payload.questions || []);
          setCurrentQuestionIndex(0);
          setIsVisible(true);
        } else if (payload.action === "hide") {
          setIsVisible(false);
        }

        return "Success";
      } catch (error) {
        console.error("Error processing quiz data:", error);
        return "Error: " + (error instanceof Error ? error.message : String(error));
      }
    };

    room.localParticipant.registerRpcMethod("client.quiz", handleShowQuiz);

    return () => {
      room.localParticipant.unregisterRpcMethod("client.quiz");
    };
  }, [room]);

  const handleAnswerSelect = (questionId, answerId) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: answerId,
    }));
  };

  const handleSubmitQuiz = async () => {
    if (!agent || !quizId || !room) return;

    try {
      const payload = {
        id: quizId,
        answers: selectedAnswers,
      };

      const result = await room.localParticipant.performRpc({
        destinationIdentity: agent.identity,
        method: "agent.submitQuiz",
        payload: JSON.stringify(payload),
      });
      console.log("Quiz submission result:", result);
      setIsVisible(false);
    } catch (error) {
      console.error("Error submitting quiz:", error);
    }
  };

  const currentQuestion =
    currentQuestionIndex !== null && questions[currentQuestionIndex]
      ? questions[currentQuestionIndex]
      : null;

  const isLastQuestion =
    currentQuestionIndex !== null && currentQuestionIndex === questions.length - 1;
  const allQuestionsAnswered =
    questions.length > 0 &&
    questions.every((q) => selectedAnswers[q.id] !== undefined);

  return (
    <AnimatePresence>
      {isVisible && currentQuestion && (
        <motion.div
          initial={{ opacity: 0, x: -40, y: 0 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, x: -40, y: 0 }}
          className="absolute left-2 md:left-6 top-10 w-80 bg-[#020617] border border-white/10 p-4 rounded-2xl shadow-2xl z-40 text-white"
        >
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-[#FDE68A]">Quiz</h2>
            <button
              onClick={() => setIsVisible(false)}
              className="text-gray-400 hover:text-white"
            >
              ×
            </button>
          </div>

          <Quiz
            question={currentQuestion}
            selectedAnswerId={selectedAnswers[currentQuestion.id]}
            onAnswerSelect={(answerId) =>
              handleAnswerSelect(currentQuestion.id, answerId)
            }
          />

          <div className="flex justify-between mt-4 text-xs text-slate-100">
            <button
              onClick={() =>
                setCurrentQuestionIndex((prev) =>
                  prev !== null ? Math.max(0, prev - 1) : 0
                )
              }
              disabled={currentQuestionIndex === 0}
              className="px-3 py-1 bg-blue-600 rounded disabled:opacity-50"
            >
              Previous
            </button>
            <span>
              {(currentQuestionIndex ?? 0) + 1} / {questions.length}
            </span>
            {!isLastQuestion ? (
              <button
                onClick={() =>
                  setCurrentQuestionIndex((prev) =>
                    prev !== null
                      ? Math.min(questions.length - 1, prev + 1)
                      : 0
                  )
                }
                className="px-3 py-1 bg-blue-600 rounded"
              >
                Next
              </button>
            ) : (
              <button
                onClick={handleSubmitQuiz}
                disabled={!allQuestionsAnswered}
                className="px-3 py-1 bg-green-600 rounded disabled:opacity-50"
              >
                Submit Quiz
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}


