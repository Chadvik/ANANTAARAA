import React from "react";

export const StarField = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    {[...Array(40)].map((_, i) => (
      <div
        key={i}
        className="absolute bg-white rounded-full animate-twinkle"
        style={{
          width: Math.random() * 3 + "px",
          height: Math.random() * 3 + "px",
          top: Math.random() * 100 + "%",
          left: Math.random() * 100 + "%",
          animationDelay: Math.random() * 5 + "s",
        }}
      />
    ))}
    <div className="absolute w-[2px] h-[100px] bg-gradient-to-b from-transparent via-white to-transparent rotate-[45deg] animate-shooting-star top-0 left-1/4"></div>
    <div
      className="absolute w-[2px] h-[150px] bg-gradient-to-b from-transparent via-cyan-200 to-transparent rotate-[45deg] animate-shooting-star top-1/3 left-3/4"
      style={{ animationDelay: "3s" }}
    ></div>
  </div>
);

export const DayBackground = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    <div className="absolute -top-32 -right-32 w-[600px] h-[600px] bg-orange-400/20 rounded-full blur-[100px] animate-pulse-glow"></div>
    <div className="absolute top-0 right-0 w-full h-full bg-[conic-gradient(from_0deg,transparent_0deg,white_10deg,transparent_20deg)] opacity-5 animate-spin-slow origin-top-right scale-[2]"></div>
    {[...Array(20)].map((_, i) => (
      <div
        key={i}
        className="absolute bg-yellow-100 rounded-full animate-float"
        style={{
          width: Math.random() * 4 + "px",
          height: Math.random() * 4 + "px",
          top: Math.random() * 100 + "%",
          left: Math.random() * 100 + "%",
          animationDuration: Math.random() * 5 + 5 + "s",
          animationDelay: Math.random() * 2 + "s",
        }}
      />
    ))}
  </div>
);
