import { Request, Response } from 'express';
import { AIService } from '../services/ai.service';
import { asyncHandler } from '../middlewares/errorHandler';

export class AIController {
  private aiService: AIService;

  constructor() {
    this.aiService = new AIService();
  }

  chat = asyncHandler(async (req: Request, res: Response) => {
    const { prompt, context } = req.body;
    const result = await this.aiService.chat(prompt, context);
    res.json({ success: true, data: result });
  });
}

