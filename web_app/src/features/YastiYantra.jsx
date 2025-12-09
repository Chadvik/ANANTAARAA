import React from "react";

// Simple iframe wrapper to host the standalone Yasti Yantra HTML
export const YastiYantra = () => (
  <div className="h-screen w-full bg-black overflow-hidden relative z-10">
    <iframe
      src="/Yasti_Yantra.html"
      title="Yasti Yantra"
      className="w-full h-full border-none block"
      style={{ backgroundColor: "#000" }}
    />
  </div>
);

