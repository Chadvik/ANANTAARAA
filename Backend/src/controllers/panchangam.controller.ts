import { Request, Response } from 'express';
import { PanchangamService } from '../services/panchangam.service';
import { asyncHandler } from '../middlewares/errorHandler';

/**
 * Panchangam Controller
 * Handles HTTP requests for Hindu calendar and panchangam data
 */

export class PanchangamController {
  private panchangamService: PanchangamService;

  constructor() {
    this.panchangamService = new PanchangamService();
  }

  /**
   * Get daily Panchangam
   * GET /api/v1/panchangam/daily
   */
  getDaily = asyncHandler(async (req: Request, res: Response) => {
    const { latitude, longitude, date, elevation, timezone } = req.query;
    
    const lat = parseFloat(latitude as string);
    const lon = parseFloat(longitude as string);
    const elev = elevation ? parseFloat(elevation as string) : 0;
    const targetDate = date ? new Date(date as string) : undefined;
    const tz = (timezone as string) || 'Asia/Kolkata';

    if (isNaN(lat) || isNaN(lon)) {
      throw new Error('Valid latitude and longitude are required');
    }

    const data = await this.panchangamService.getDaily(lat, lon, targetDate, elev, tz);
    
    res.json({
      success: true,
      data
    });
  });

  /**
   * Get monthly Panchangam
   * GET /api/v1/panchangam/monthly
   */
  getMonthly = asyncHandler(async (req: Request, res: Response) => {
    const { latitude, longitude, year, month, elevation } = req.query;
    
    const lat = parseFloat(latitude as string);
    const lon = parseFloat(longitude as string);
    const elev = elevation ? parseFloat(elevation as string) : 0;
    const currentDate = new Date();
    const targetYear = year ? parseInt(year as string) : currentDate.getFullYear();
    const targetMonth = month ? parseInt(month as string) : currentDate.getMonth() + 1;

    if (isNaN(lat) || isNaN(lon)) {
      throw new Error('Valid latitude and longitude are required');
    }

    const data = await this.panchangamService.getMonthly(lat, lon, targetYear, targetMonth, elev);
    
    res.json({
      success: true,
      data
    });
  });

  /**
   * Get Ekadashi dates
   * GET /api/v1/panchangam/ekadashi
   */
  getEkadashi = asyncHandler(async (req: Request, res: Response) => {
    const { latitude, longitude, start_date, count, elevation } = req.query;
    
    const lat = parseFloat(latitude as string);
    const lon = parseFloat(longitude as string);
    const elev = elevation ? parseFloat(elevation as string) : 0;
    const startDate = start_date ? new Date(start_date as string) : undefined;
    const ekadashiCount = count ? parseInt(count as string) : 12;

    if (isNaN(lat) || isNaN(lon)) {
      throw new Error('Valid latitude and longitude are required');
    }

    const data = await this.panchangamService.getEkadashiDates(lat, lon, startDate, ekadashiCount, elev);
    
    res.json({
      success: true,
      data
    });
  });

  /**
   * Get daily insights and events
   * GET /api/v1/panchangam/insights
   */
  getInsights = asyncHandler(async (req: Request, res: Response) => {
    const { latitude, longitude, date } = req.query;
    
    const lat = latitude ? parseFloat(latitude as string) : undefined;
    const lon = longitude ? parseFloat(longitude as string) : undefined;
    const targetDate = date ? new Date(date as string) : undefined;

    if ((lat !== undefined && isNaN(lat)) || (lon !== undefined && isNaN(lon))) {
      throw new Error('Valid latitude and longitude are required if provided');
    }

    const insights = await this.panchangamService.getInsights(lat, lon, targetDate);
    
    res.json({
      success: true,
      data: {
        insights,
        date: targetDate ? targetDate.toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
      }
    });
  });
}
