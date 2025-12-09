import React, { useEffect, useRef } from "react";
import useCombinedTranscriptions from "./useCombinedTranscriptions";

export default function TranscriptionView() {
  const combinedTranscriptions = useCombinedTranscriptions();
  const containerRef = useRef(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [combinedTranscriptions]);

  return (
    <div className="relative h-[170px] w-full max-w-[720px] mx-auto mt-4">
      <div className="absolute top-0 left-0 right-0 h-8 bg-gradient-to-b from-[var(--lk-bg,#020617)] to-transparent z-10 pointer-events-none" />
      <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-[var(--lk-bg,#020617)] to-transparent z-10 pointer-events-none" />

      <div
        ref={containerRef}
        className="h-full flex flex-col gap-2 overflow-y-auto px-4 py-4 rounded-2xl border border-white/5 bg-slate-950/60"
      >
        {combinedTranscriptions.map((segment) => (
          <div
            key={segment.id}
            className={
              segment.role === "assistant"
                ? "p-2 self-start text-sm text-slate-100"
                : "bg-gray-800 rounded-md p-2 self-end text-sm text-slate-100"
            }
          >
            {segment.text}
          </div>
        ))}
      </div>
    </div>
  );
}


