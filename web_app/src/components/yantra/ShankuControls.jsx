import React from "react";
import { Play, Pause, RotateCcw, MapPin, Calendar, Clock } from "lucide-react";

export const ShankuControls = ({
  latitude,
  longitude,
  dayOfYear,
  timeOfDay,
  isPlaying,
  onLatitudeChange,
  onLongitudeChange,
  onDayOfYearChange,
  onTimeOfDayChange,
  onTogglePlaying,
  onReset,
}) => {
  // Calculate month and day from dayOfYear
  const getDateFromDayOfYear = (day) => {
    const date = new Date(2024, 0, day);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  // Format time of day
  const formatTimeOfDay = (time) => {
    const hrs = Math.floor(time);
    const mins = Math.round((time - hrs) * 60);
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-4">
      {/* Location Display */}
      <div className="bg-[#1E293B] p-4 rounded-xl border border-[#D4A574]/30">
        <div className="flex items-center justify-center gap-2 mb-2">
          <MapPin size={18} className="text-[#D4A574]" />
          <span className="text-sm font-mono font-bold text-[#D4A574]">
            {latitude.toFixed(2)}°N, {longitude.toFixed(2)}°E
          </span>
        </div>
        <div className="text-xs text-white/50 text-center">
          Location
        </div>
      </div>

      {/* Latitude Slider */}
      <div>
        <label className="text-xs text-white/50 block mb-2 font-medium">
          Latitude: {latitude.toFixed(2)}° (-90° to +90°)
        </label>
        <input
          type="range"
          min="-90"
          max="90"
          step="0.1"
          value={latitude}
          onChange={(e) => onLatitudeChange(parseFloat(e.target.value))}
          className="w-full h-2 bg-[#1E293B] rounded-lg appearance-none cursor-pointer accent-[#06B6D4]"
        />
        <div className="flex justify-between text-[10px] text-white/30 mt-1">
          <span>-90°</span>
          <span>0°</span>
          <span>+90°</span>
        </div>
      </div>

      {/* Longitude Slider */}
      <div>
        <label className="text-xs text-white/50 block mb-2 font-medium">
          Longitude: {longitude.toFixed(2)}° (-180° to +180°)
        </label>
        <input
          type="range"
          min="-180"
          max="180"
          step="0.1"
          value={longitude}
          onChange={(e) => onLongitudeChange(parseFloat(e.target.value))}
          className="w-full h-2 bg-[#1E293B] rounded-lg appearance-none cursor-pointer accent-[#06B6D4]"
        />
        <div className="flex justify-between text-[10px] text-white/30 mt-1">
          <span>-180°</span>
          <span>0°</span>
          <span>+180°</span>
        </div>
      </div>

      {/* Day of Year Slider */}
      <div>
        <label className="text-xs text-white/50 block mb-2 font-medium flex items-center gap-2">
          <Calendar size={12} />
          Day of Year: {dayOfYear} ({getDateFromDayOfYear(dayOfYear)})
        </label>
        <input
          type="range"
          min="1"
          max="365"
          step="1"
          value={dayOfYear}
          onChange={(e) => onDayOfYearChange(parseInt(e.target.value))}
          className="w-full h-2 bg-[#1E293B] rounded-lg appearance-none cursor-pointer accent-[#D4A574]"
        />
        <div className="flex justify-between text-[10px] text-white/30 mt-1">
          <span>Jan 1</span>
          <span>Jun 21</span>
          <span>Dec 31</span>
        </div>
      </div>

      {/* Time of Day Slider */}
      <div>
        <label className="text-xs text-white/50 block mb-2 font-medium flex items-center gap-2">
          <Clock size={12} />
          Time of Day: {formatTimeOfDay(timeOfDay)} (0-24h)
        </label>
        <input
          type="range"
          min="0"
          max="24"
          step="0.1"
          value={timeOfDay}
          onChange={(e) => onTimeOfDayChange(parseFloat(e.target.value))}
          className="w-full h-2 bg-[#1E293B] rounded-lg appearance-none cursor-pointer accent-[#D4A574]"
        />
        <div className="flex justify-between text-[10px] text-white/30 mt-1">
          <span>00:00</span>
          <span>12:00</span>
          <span>24:00</span>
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

