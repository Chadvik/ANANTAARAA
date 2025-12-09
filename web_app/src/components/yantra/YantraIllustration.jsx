import React, { useEffect, useRef, useState } from "react";

const getPublicUrl = (file) => {
  const base = (import.meta.env?.BASE_URL || "/").replace(/\/+$/, "");
  const cleanFile = file.replace(/^\/+/, "");
  return `${base}/${cleanFile}`;
};

export const YantraIllustration = ({ 
  yantraId, 
  solarTime, 
  declination, 
  latitude, 
  longitude,
  dayOfYear,
  timeOfDay,
  sunPath,
  starAzimuth,
  observerAzimuth,
  stringAzimuth,
  chakraHourAngle,
  chakraDeclination,
  chakraLatitude,
  showLocationPanel = true, // hide external UI when embedding in preview contexts
  onFindingsUpdate, // callback to receive findings from HTML
}) => {
  const iframeRef = useRef(null);

  useEffect(() => {
    if (iframeRef.current) {
      // Post message to iframe with current parameters based on yantra type
      if (yantraId === 'shanku' || yantraId === 'nadi') {
        // Shanku and Nadi use latitude, longitude, dayOfYear, timeOfDay
        iframeRef.current.contentWindow?.postMessage({
          type: 'updateParams',
          latitude: latitude || 26.92,
          longitude: longitude || 75.78,
          dayOfYear: dayOfYear || 180,
          timeOfDay: timeOfDay || 12.0,
        }, '*');
      } else if (yantraId === 'digamsa') {
        iframeRef.current.contentWindow?.postMessage({
          type: 'updateParams',
          starAzimuth: starAzimuth ?? 45,
          observerAzimuth: observerAzimuth ?? 225,
          stringAzimuth: stringAzimuth ?? 0,
        }, '*');
      } else if (yantraId === 'chakra') {
        iframeRef.current.contentWindow?.postMessage({
          type: 'updateParams',
          hourAngle: chakraHourAngle ?? 0,
          declination: chakraDeclination ?? 0,
          latitude: chakraLatitude ?? latitude ?? 27,
        }, '*');
      } else if (yantraId === 'rama') {
        // Rama uses sunPath (0-180)
        iframeRef.current.contentWindow?.postMessage({
          type: 'updateParams',
          sunPath: sunPath !== undefined ? sunPath : 90,
        }, '*');
        // Also try to set CONFIG.sunPath directly for compatibility
        iframeRef.current.contentWindow?.postMessage({
          type: 'setSunPath',
          sunPath: sunPath !== undefined ? sunPath : 90,
        }, '*');
      } else {
        // Samrat uses solarTime and declination
        iframeRef.current.contentWindow?.postMessage({
          type: 'updateParams',
          solarTime: solarTime || 9.0,
          declination: declination || 0.0,
        }, '*');
      }
    }
  }, [solarTime, declination, yantraId, latitude, longitude, dayOfYear, timeOfDay, sunPath]);

  // Map yantra IDs to their HTML file paths
  const htmlFileMap = {
    samrat: 'samrat_yantra_standalone.html',
    shanku: 'shanku_illustration.html',
    rama: 'rama_samrat_yantra.html',
    nadi: 'nadi_valaya.html',
    digamsa: 'digamsa_yantra.html',
    chakra: 'chakra_yantra.html',
    "jai-prakash": 'jai_prakash.html',
  };

  const [iframeLoaded, setIframeLoaded] = useState(false);
  const iframeSrc = `${getPublicUrl(htmlFileMap[yantraId] || htmlFileMap.samrat)}${showLocationPanel ? "" : "?mode=preview"}`;

  // Function to send parameters to iframe
  const sendParamsToIframe = () => {
    if (!iframeRef.current?.contentWindow) return;

    try {
      if (yantraId === 'shanku' || yantraId === 'nadi') {
        // Shanku and Nadi use latitude, longitude, dayOfYear, timeOfDay
        // Ensure all values are valid numbers
        // HTML file defaults: latitude: 23.25, longitude: 77.42, dayOfYear: 1, timeOfDay: 12
        const params = {
          type: 'updateParams',
          latitude: typeof latitude === 'number' && !isNaN(latitude) ? latitude : 23.25,
          longitude: typeof longitude === 'number' && !isNaN(longitude) ? longitude : 77.42,
          dayOfYear: typeof dayOfYear === 'number' && !isNaN(dayOfYear) && dayOfYear >= 1 && dayOfYear <= 365 ? dayOfYear : (() => {
            const now = new Date();
            const start = new Date(now.getFullYear(), 0, 0);
            return Math.floor((now - start) / (1000 * 60 * 60 * 24)) || 1;
          })(),
          timeOfDay: typeof timeOfDay === 'number' && !isNaN(timeOfDay) && timeOfDay >= 0 && timeOfDay <= 24 ? timeOfDay : 12.0,
        };
        iframeRef.current.contentWindow.postMessage(params, '*');
      } else if (yantraId === 'digamsa') {
        const params = {
          type: 'updateParams',
          starAzimuth: typeof starAzimuth === 'number' && !isNaN(starAzimuth) ? starAzimuth : 45,
          observerAzimuth: typeof observerAzimuth === 'number' && !isNaN(observerAzimuth) ? observerAzimuth : 225,
          stringAzimuth: typeof stringAzimuth === 'number' && !isNaN(stringAzimuth) ? stringAzimuth : 0,
        };
        iframeRef.current.contentWindow.postMessage(params, '*');
      } else if (yantraId === 'chakra') {
        const params = {
          type: 'updateParams',
          hourAngle: typeof chakraHourAngle === 'number' && !isNaN(chakraHourAngle) ? chakraHourAngle : 0,
          declination: typeof chakraDeclination === 'number' && !isNaN(chakraDeclination) ? chakraDeclination : 0,
          latitude: typeof chakraLatitude === 'number' && !isNaN(chakraLatitude)
            ? chakraLatitude
            : (typeof latitude === 'number' && !isNaN(latitude) ? latitude : 27),
        };
        iframeRef.current.contentWindow.postMessage(params, '*');
      } else if (yantraId === 'rama') {
        // Rama uses sunPath (0-180)
        const params = {
          type: 'updateParams',
          sunPath: typeof sunPath === 'number' && !isNaN(sunPath) ? sunPath : 90,
        };
        iframeRef.current.contentWindow.postMessage(params, '*');
        // Also try to set CONFIG.sunPath directly for compatibility
        iframeRef.current.contentWindow.postMessage({
          type: 'setSunPath',
          sunPath: typeof sunPath === 'number' && !isNaN(sunPath) ? sunPath : 90,
        }, '*');
      } else {
        // Samrat uses solarTime and declination
        const params = {
          type: 'updateParams',
          solarTime: typeof solarTime === 'number' && !isNaN(solarTime) ? solarTime : 9.0,
          declination: typeof declination === 'number' && !isNaN(declination) ? declination : 0.0,
        };
        iframeRef.current.contentWindow.postMessage(params, '*');
      }
    } catch (error) {
      console.warn('Error sending message to iframe:', error);
    }
  };

  // Send parameters when they change (only if iframe is loaded)
  useEffect(() => {
    if (iframeLoaded) {
      // Small delay to ensure iframe is ready
      const timeout = setTimeout(() => {
        sendParamsToIframe();
      }, 100);
      return () => clearTimeout(timeout);
    }
  }, [solarTime, declination, yantraId, latitude, longitude, dayOfYear, timeOfDay, sunPath, starAzimuth, observerAzimuth, stringAzimuth, chakraHourAngle, chakraDeclination, chakraLatitude, iframeLoaded]);

  // Reset loaded state when yantra changes
  useEffect(() => {
    setIframeLoaded(false);
  }, [yantraId, showLocationPanel]);

  // Listen for findings from HTML iframe
  useEffect(() => {
    if (!onFindingsUpdate) return;

    const handleMessage = (event) => {
      // Accept messages from same origin (our HTML files)
      if (event.data && event.data.type === 'findings') {
        onFindingsUpdate(event.data.findings);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onFindingsUpdate]);

  const handleIframeLoad = () => {
    setIframeLoaded(true);
    // Send initial parameters after iframe loads
    setTimeout(() => {
      sendParamsToIframe();
    }, 500); // Give iframe time to initialize
  };

  return (
    <div className="w-full h-full relative bg-[#03040a] rounded-xl overflow-hidden border border-white/10">
      <iframe
        ref={iframeRef}
        src={iframeSrc}
        className="w-full h-full border-0"
        title={`${yantraId} Illustration`}
        style={{ minHeight: '500px' }}
        onLoad={handleIframeLoad}
        // Removed allow="scripts" and sandbox="..."
        // Standard iframe behavior allows scripts and same-origin by default, 
        // which is what we want for trusted local content.
      />
      {/* Loading overlay - only show if not loaded */}
      {!iframeLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#03040a] z-10">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-[#06B6D4] border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
            <div className="text-white/60 text-sm">
              Loading {yantraId} illustration...
            </div>
          </div>
        </div>
      )}
    </div>
  );
};