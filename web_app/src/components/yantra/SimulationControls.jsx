import React from "react";
import { Play, Pause, RotateCcw, Clock } from "lucide-react";

export const SimulationControls = ({
  solarTime,
  declination,
  isPlaying,
  onSolarTimeChange,
  onDeclinationChange,
  onTogglePlaying,
  onReset,
  timeDisplay,
  declinationDisplay,
}) => {
  return (
    <div className="space-y-4">
      {/* Time Display */}
      <div className="bg-[#1E293B] p-4 rounded-xl border border-[#D4A574]/30">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Clock size={18} className="text-[#D4A574]" />
          <span className="text-lg font-mono font-bold text-[#D4A574]">
            {timeDisplay}
          </span>
        </div>
        <div className="text-xs text-white/50 text-center">
          Solar Time
        </div>
      </div>

      {/* Solar Time Slider */}
      <div>
        <label className="text-xs text-white/50 block mb-2 font-medium">
          Solar Time: {solarTime.toFixed(1)}h (4-20h)
        </label>
        <input
          type="range"
          min="4"
          max="20"
          step="0.1"
          value={solarTime}
          onChange={(e) => onSolarTimeChange(parseFloat(e.target.value))}
          className="w-full h-2 bg-[#1E293B] rounded-lg appearance-none cursor-pointer accent-[#06B6D4]"
        />
        <div className="flex justify-between text-[10px] text-white/30 mt-1">
          <span>4h</span>
          <span>12h</span>
          <span>20h</span>
        </div>
      </div>

      {/* Declination Slider */}
      <div>
        <label className="text-xs text-white/50 block mb-2 font-medium">
          Declination: {declinationDisplay} (-90° to +90°)
        </label>
        <input
          type="range"
          min="-90"
          max="90"
          step="1"
          value={(declination * 180 / Math.PI).toFixed(0)}
          onChange={(e) => {
            const deg = parseFloat(e.target.value);
            onDeclinationChange(deg * Math.PI / 180);
          }}
          className="w-full h-2 bg-[#1E293B] rounded-lg appearance-none cursor-pointer accent-[#D4A574]"
        />
        <div className="flex justify-between text-[10px] text-white/30 mt-1">
          <span>-90°</span>
          <span>0°</span>
          <span>+90°</span>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="flex gap-3 pt-2">
        <button
          onClick={onTogglePlaying}
          className="flex-1 py-3 bg-[#06B6D4] hover:bg-[#0891b2] text-white font-bold rounded-xl shadow-lg shadow-[#06B6D4]/20 transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
        >
          {isPlaying ? (
            <>
              <Pause size={16} />
              Pause
            </>
          ) : (
            <>
              <Play size={16} />
              Play
            </>
          )}
        </button>
        <button
          onClick={onReset}
          className="px-4 py-3 border border-white/30 text-white rounded-xl hover:bg-white/10 transition-all flex items-center justify-center gap-2"
        >
          <RotateCcw size={16} />
          Reset
        </button>
      </div>
    </div>
  );
};

