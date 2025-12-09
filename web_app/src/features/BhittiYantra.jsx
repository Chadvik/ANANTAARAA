import React from "react";

// Simple iframe wrapper to host the standalone Bhitti Yantra HTML
export const BhittiYantra = () => (
  <div className="h-screen w-full bg-black overflow-hidden relative z-10">
    <iframe
      src="/bhitti_yantra.html"
      title="Bhitti Yantra"
      className="w-full h-full border-none block"
      style={{ backgroundColor: "#000" }}
    />
  </div>
);

