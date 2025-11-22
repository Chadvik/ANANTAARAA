import { Request, Response, NextFunction } from 'express';

/**
 * Device Detection Middleware
 * Detects whether the request is coming from a Mobile App or Web Browser
 * This information is useful for:
 * - Customizing responses based on platform
 * - Analytics and logging
 * - Platform-specific optimizations
 */

export interface DeviceInfo {
  platform: 'web' | 'mobile' | 'unknown';
  deviceType: 'ios' | 'android' | 'web' | 'unknown';
  userAgent: string;
}

// Extend Express Request to include device info
declare global {
  namespace Express {
    interface Request {
      device?: DeviceInfo;
    }
  }
}

export const deviceDetection = (req: Request, res: Response, next: NextFunction): void => {
  const userAgent = req.get('user-agent') || '';
  const deviceTypeHeader = req.get('x-device-type') || '';
  const platformHeader = req.get('x-platform') || '';

  let platform: 'web' | 'mobile' | 'unknown' = 'unknown';
  let deviceType: 'ios' | 'android' | 'web' | 'unknown' = 'unknown';

  // Check custom headers first (set by mobile apps)
  if (platformHeader) {
    platform = platformHeader.toLowerCase() === 'mobile' ? 'mobile' : 'web';
  }

  if (deviceTypeHeader) {
    const type = deviceTypeHeader.toLowerCase();
    if (type === 'ios' || type === 'android') {
      deviceType = type;
      platform = 'mobile';
    } else if (type === 'web') {
      deviceType = 'web';
      platform = 'web';
    }
  }

  // Fallback to User-Agent parsing if headers not present
  if (platform === 'unknown') {
    const ua = userAgent.toLowerCase();

    // Mobile detection
    if (ua.includes('mobile') || ua.includes('android') || ua.includes('iphone') || ua.includes('ipad')) {
      platform = 'mobile';

      if (ua.includes('iphone') || ua.includes('ipad') || ua.includes('ipod')) {
        deviceType = 'ios';
      } else if (ua.includes('android')) {
        deviceType = 'android';
      }
    } else {
      // Web browser detection
      if (ua.includes('mozilla') || ua.includes('chrome') || ua.includes('firefox') || ua.includes('safari') || ua.includes('edge')) {
        platform = 'web';
        deviceType = 'web';
      }
    }
  }

  // Attach device info to request object
  req.device = {
    platform,
    deviceType,
    userAgent
  };

  // Optional: Log device info in development
  if (process.env.NODE_ENV === 'development') {
    console.log(`[Device Detection] Platform: ${platform}, Device: ${deviceType}`);
  }

  next();
};

