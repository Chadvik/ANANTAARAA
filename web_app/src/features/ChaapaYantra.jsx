import React from "react";

/**
 * Simple wrapper that loads the standalone Chaapa Yantra HTML
 * from the public folder inside an iframe.
 */
export const ChaapaYantra = () => {
  return (
    <div className="h-screen w-full bg-black overflow-hidden relative z-10">
      <iframe
        src="/chaapa.html"
        title="Chaapa Yantra"
        className="w-full h-full border-none block"
        style={{ backgroundColor: "#000" }}
      />
    </div>
  );
};

