import React from "react";
import { Play, Pause, RotateCcw, Sun } from "lucide-react";

export const RamaControls = ({
  sunPath,
  isPlaying,
  onSunPathChange,
  onTogglePlaying,
  onReset,
}) => {
  // sunPath is 0-180, where 0 is sunrise and 180 is sunset
  const getSunPosition = (path) => {
    if (path < 90) {
      return `Morning (${path.toFixed(0)}°)`;
    } else if (path === 90) {
      return 'Noon (90°)';
    } else {
      return `Afternoon (${path.toFixed(0)}°)`;
    }
  };

  return (
    <div className="space-y-4">
      {/* Sun Path Display */}
      <div className="bg-[#1E293B] p-4 rounded-xl border border-[#D4A574]/30">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Sun size={18} className="text-[#D4A574]" />
          <span className="text-lg font-mono font-bold text-[#D4A574]">
            {sunPath.toFixed(0)}°
          </span>
        </div>
        <div className="text-xs text-white/50 text-center">
          {getSunPosition(sunPath)}
        </div>
      </div>

      {/* Sun Path Slider */}
      <div>
        <label className="text-xs text-white/50 block mb-2 font-medium">
          Sun Path: {sunPath.toFixed(0)}° (0° to 180°)
        </label>
        <input
          type="range"
          min="0"
          max="180"
          step="1"
          value={sunPath}
          onChange={(e) => onSunPathChange(parseFloat(e.target.value))}
          className="w-full h-2 bg-[#1E293B] rounded-lg appearance-none cursor-pointer accent-[#D4A574]"
        />
        <div className="flex justify-between text-[10px] text-white/30 mt-1">
          <span>Sunrise (0°)</span>
          <span>Noon (90°)</span>
          <span>Sunset (180°)</span>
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

