import { Request, Response } from 'express';
import { DownloadsService } from '../services/downloads.service';
import { asyncHandler } from '../middlewares/errorHandler';

export class DownloadsController {
  private downloadsService: DownloadsService;

  constructor() {
    this.downloadsService = new DownloadsService();
  }

  getYantraDownload = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { file_type } = req.query;
    const url = await this.downloadsService.getYantraDownloadUrl(id, file_type as string);
    res.json({ success: true, data: { download_url: url } });
  });
}

