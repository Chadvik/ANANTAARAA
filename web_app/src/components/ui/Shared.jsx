import React, { useState, useEffect, useRef } from "react";
import { Clock, CheckCircle2 } from "lucide-react";

export const ScrambleText = ({ text, active = true }) => {
  const [display, setDisplay] = useState(text);
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
  useEffect(() => {
    if (!active) return;
    let iter = 0;
    const interval = setInterval(() => {
      setDisplay(
        text
          .split("")
          .map((l, i) =>
            i < iter ? text[i] : chars[Math.floor(Math.random() * chars.length)]
          )
          .join("")
      );
      if (iter >= text.length) clearInterval(interval);
      iter += 1 / 3;
    }, 30);
    return () => clearInterval(interval);
  }, [text, active]);
  return <span>{display}</span>;
};

export const MagneticButton = ({ children, onClick, className = "" }) => {
  const ref = useRef(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const handleMove = (e) => {
    if (!ref.current) return;
    const { left, top, width, height } = ref.current.getBoundingClientRect();
    const x = (e.clientX - (left + width / 2)) / 5;
    const y = (e.clientY - (top + height / 2)) / 5;
    setPos({ x, y });
  };
  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={() => setPos({ x: 0, y: 0 })}
      onClick={onClick}
      style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }}
      className={`transition-transform duration-200 ease-out cursor-pointer ${className}`}
    >
      {children}
    </div>
  );
};

export const Levitating = ({ children, delay = 0 }) => (
  <div className="animate-float" style={{ animationDelay: `${delay}s` }}>
    {children}
  </div>
);

export const SpotlightCard = ({
  children,
  className = "",
  onClick,
  active,
}) => {
  const divRef = useRef(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState(0);

  const handleMouseMove = (e) => {
    if (!divRef.current) return;
    const rect = divRef.current.getBoundingClientRect();
    setPosition({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    setOpacity(1);
  };

  return (
    <div
      ref={divRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setOpacity(0)}
      className={`relative overflow-hidden rounded-2xl border transition-all duration-500 ${
        active
          ? "border-[#D4A574] bg-[#1E293B] scale-[1.02]"
          : "border-white/10 bg-white/5 hover:scale-[1.01]"
      } ${className}`}
    >
      <div
        className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-300"
        style={{
          opacity,
          background: `radial-gradient(600px circle at ${position.x}px ${position.y}px, rgba(212, 165, 116, 0.15), transparent 40%)`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
};

export const WebCard = ({ yantra, active, onClick, variant = "vertical" }) => {
  const Icon = yantra.icon;
  return (
    <SpotlightCard
      onClick={onClick}
      active={active}
      className={`cursor-pointer group ${
        variant === "vertical" ? "w-full" : "h-full"
      }`}
    >
      <div className="h-32 relative overflow-hidden">
        <img
          src={yantra.img}
          alt={yantra.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1E293B] to-transparent opacity-90"></div>
        <div className="absolute bottom-3 left-3 bg-black/40 backdrop-blur-md px-2 py-1 rounded-lg text-white text-[10px] font-bold flex items-center border border-white/10">
          <Clock size={10} className="mr-1" /> {yantra.time}
        </div>
      </div>

      <div className="p-4 relative -mt-8">
        <div className="flex justify-between items-start mb-2">
          <div
            className={`p-2 rounded-xl backdrop-blur-md border border-white/10 transition-all duration-300 ${
              active
                ? "bg-[#D4A574] text-[#2D3E5F] rotate-12 scale-110"
                : "bg-white/10 text-white group-hover:bg-[#D4A574] group-hover:text-[#2D3E5F]"
            }`}
          >
            <Icon size={18} />
          </div>
          {active && (
            <CheckCircle2
              size={18}
              className="text-[#D4A574] fill-[#D4A574]/20 animate-pulse"
            />
          )}
        </div>
        <h3
          className={`font-serif font-bold text-base mb-1 ${
            active ? "text-white" : "text-white/80"
          }`}
        >
          {yantra.name}
        </h3>
        <p className="text-[#D4A574] text-[10px] font-bold uppercase tracking-widest mb-2">
          {yantra.subtitle}
        </p>
        <p className="text-white/50 text-xs leading-relaxed line-clamp-2 mb-3">
          {yantra.desc}
        </p>
        <div className="flex flex-wrap gap-2">
          {yantra.tags.map((tag) => (
            <span
              key={tag}
              className="text-[9px] font-mono text-[#06B6D4] bg-[#06B6D4]/10 px-2 py-1 rounded border border-[#06B6D4]/20"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </SpotlightCard>
  );
};
