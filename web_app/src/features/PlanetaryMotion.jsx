import React from "react";

export const PlanetaryMotion = () => {
  return (
    <div className="h-screen w-full bg-black overflow-hidden relative z-10">
      <iframe
        src="/khagol/chakra.html"
        title="Planetary Motion"
        className="w-full h-full border-none block"
        style={{ backgroundColor: "#000" }}
      />
    </div>
  );
};