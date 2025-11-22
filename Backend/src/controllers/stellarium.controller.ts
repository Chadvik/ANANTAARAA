import { Request, Response } from 'express';
import { StellariumService } from '../services/stellarium.service';
import { asyncHandler } from '../middlewares/errorHandler';

export class StellariumController {
  private stellariumService: StellariumService;

  constructor() {
    this.stellariumService = new StellariumService();
  }

  getSkyData = asyncHandler(async (req: Request, res: Response) => {
    const { latitude, longitude, timestamp } = req.query;
    const data = await this.stellariumService.getSkyData(
      parseFloat(latitude as string),
      parseFloat(longitude as string),
      timestamp as string
    );
    res.json({ success: true, data });
  });
}

