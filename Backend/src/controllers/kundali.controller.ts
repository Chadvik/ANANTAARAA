import { Request, Response } from 'express';
import { KundaliService } from '../services/kundali.service';
import { asyncHandler } from '../middlewares/errorHandler';

export class KundaliController {
  private kundaliService: KundaliService;

  constructor() {
    this.kundaliService = new KundaliService();
  }

  generate = asyncHandler(async (req: Request, res: Response) => {
    const { name, dob, time, latitude, longitude } = req.body;
    const result = await this.kundaliService.generate(name, dob, time, latitude, longitude);
    res.json({ success: true, data: result });
  });
}

