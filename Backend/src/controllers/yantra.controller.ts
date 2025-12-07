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

  /**
   * Create a new yantra
   * POST /api/v1/yantras
   */
  createYantra = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const {
      name,
      subtitle,
      img_url,
      tags,
      full_description,
      image_gallery,
      details,
      mode
    } = req.body;

    const yantra = await this.yantraService.createYantra({
      name,
      subtitle,
      img_url,
      tags,
      full_description,
      image_gallery,
      details,
      mode
    });

    res.status(201).json({
      success: true,
      message: 'Yantra created successfully',
      data: { yantra }
    });
  });

  /**
   * Update a yantra
   * PUT /api/v1/yantras/:id
   */
  updateYantra = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;
    const {
      name,
      subtitle,
      img_url,
      tags,
      full_description,
      image_gallery,
      details,
      mode
    } = req.body;

    const yantra = await this.yantraService.updateYantra(id, {
      name,
      subtitle,
      img_url,
      tags,
      full_description,
      image_gallery,
      details,
      mode
    });

    res.status(200).json({
      success: true,
      message: 'Yantra updated successfully',
      data: { yantra }
    });
  });

  /**
   * Delete a yantra
   * DELETE /api/v1/yantras/:id
   */
  deleteYantra = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;

    await this.yantraService.deleteYantra(id);

    res.status(200).json({
      success: true,
      message: 'Yantra deleted successfully'
    });
  });
}

