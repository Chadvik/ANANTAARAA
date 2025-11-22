import { Request, Response, NextFunction } from 'express';
import { YantraService } from '../services/yantra.service';
import { asyncHandler } from '../middlewares/errorHandler';

/**
 * Yantra Controller
 * Handles Yantra/Instrument endpoints
 */

export class YantraController {
  private yantraService: YantraService;

  constructor() {
    this.yantraService = new YantraService();
  }

  /**
   * Get list of yantras
   * GET /api/v1/yantras
   */
  getYantras = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { mode, search_term } = req.query;

    const yantras = await this.yantraService.getYantras(
      mode as 'heritage' | 'scientist' | undefined,
      search_term as string | undefined
    );

    res.status(200).json({
      success: true,
      data: { yantras }
    });
  });

  /**
   * Get yantra by ID
   * GET /api/v1/yantras/:id
   */
  getYantraById = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;

    const yantra = await this.yantraService.getYantraById(id);

    res.status(200).json({
      success: true,
      data: { yantra }
    });
  });
}

