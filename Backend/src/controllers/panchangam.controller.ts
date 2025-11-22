import { Request, Response, NextFunction } from 'express';
import { PanchangamService } from '../services/panchangam.service';
import { asyncHandler } from '../middlewares/errorHandler';

export class PanchangamController {
  private panchangamService: PanchangamService;

  constructor() {
    this.panchangamService = new PanchangamService();
  }

  getDaily = asyncHandler(async (req: Request, res: Response) => {
    const { latitude, longitude } = req.query;
    const data = await this.panchangamService.getDaily(
      parseFloat(latitude as string),
      parseFloat(longitude as string)
    );
    res.json({ success: true, data });
  });

  getInsights = asyncHandler(async (req: Request, res: Response) => {
    const insights = await this.panchangamService.getInsights();
    res.json({ success: true, data: { insights } });
  });
}

