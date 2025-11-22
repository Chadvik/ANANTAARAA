import React from "react";

export const GoldLogo = ({ size = 24 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M6 3L3 6L11 14L14 11L6 3Z" fill="gold" />
    <path d="M18 21L21 18L13 10L10 13L18 21Z" fill="gold" />
    <path d="M3 21L21 3" stroke="url(#goldGradient)" strokeWidth="3" />
    <defs>
      <linearGradient
        id="goldGradient"
        x1="3"
        y1="21"
        x2="21"
        y2="3"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#D4A574" />
        <stop offset="1" stopColor="#C4956F" />
      </linearGradient>
    </defs>
  </svg>
);

// Add other shared UI components here as needed
export const TiltCard = ({ children, className }) => (
  <div className={`tilt-card ${className}`}>{children}</div>
);

export const SectionHeader = ({ title }) => (
  <h2 className="text-xl font-bold text-white mb-4">{title}</h2>
);

export const FeatureButton = ({ icon: Icon, label, onClick }) => (
  <button
    onClick={onClick}
    className="flex flex-col items-center p-4 bg-white/5 rounded-xl transition-all hover:bg-white/10 active:scale-95"
  >
    {Icon && <Icon size={24} className="mb-2 text-[#D4A574]" />}
    <span className="text-xs text-white/80 font-semibold">{label}</span>
  </button>
);

export const GlassCard = ({ children, className }) => (
  <div
    className={`bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10 ${className}`}
  >
    {children}
  </div>
);

export const AnimatedNumber = ({ value, suffix = "" }) => {
  const [displayValue, setDisplayValue] = React.useState(0);

  React.useEffect(() => {
    let start = 0;
    const end = value;
    const duration = 1000;
    const increment = (end / duration) * 10;

    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        start = end;
        clearInterval(timer);
      }
      setDisplayValue(Math.floor(start));
    }, 10);

    return () => clearInterval(timer);
  }, [value]);

  return (
    <span>
      {displayValue}
      {suffix}
    </span>
  );
};

export const StarField = () => (
  <div className="absolute inset-0 z-0 overflow-hidden">
    {Array.from({ length: 100 }).map((_, i) => (
      <div
        key={i}
        className="absolute bg-white rounded-full animate-twinkle"
        style={{
          width: `${Math.random() * 2}px`,
          height: `${Math.random() * 2}px`,
          top: `${Math.random() * 100}%`,
          left: `${Math.random() * 100}%`,
          animationDelay: `${Math.random() * 5}s`,
          opacity: Math.random(),
        }}
      ></div>
    ))}
  </div>
);
