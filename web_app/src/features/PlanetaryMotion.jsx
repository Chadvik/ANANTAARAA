import React from "react";

export const PlanetaryMotion = () => {
  return (
    // "pl-64" reserves space for the Sidebar
    <div className="h-screen w-full pl-64 bg-black overflow-hidden relative z-10">
      <iframe
        src="/khagol/chakra.html"
        title="Planetary Motion"
        className="w-full h-full border-none block"
        style={{ backgroundColor: "#000" }} // Ensures no white flash while loading
      />
    </div>
  );
};
