import { Request, Response } from 'express';
import { ClassroomService } from '../services/classroom.service';
import { asyncHandler } from '../middlewares/errorHandler';

export class ClassroomController {
  private classroomService: ClassroomService;

  constructor() {
    this.classroomService = new ClassroomService();
  }

  getLessons = asyncHandler(async (req: Request, res: Response) => {
    const { age_group, lesson_id } = req.query;
    const lessons = await this.classroomService.getLessons(
      age_group as string,
      lesson_id as string
    );
    res.json({ success: true, data: { lessons } });
  });
}

