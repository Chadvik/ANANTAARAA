import { Router } from 'express';
import { ClassroomController } from '../controllers/classroom.controller';

const router = Router();
const classroomController = new ClassroomController();

/**
 * @swagger
 * /classroom/lessons:
 *   get:
 *     summary: Get classroom lessons
 *     description: Retrieves lesson plans and materials for the Interactive Classroom
 *     tags: [Classroom]
 *     parameters:
 *       - in: query
 *         name: age_group
 *         schema:
 *           type: string
 *       - in: query
 *         name: lesson_id
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of lessons
 */
router.get('/lessons', classroomController.getLessons);

export { router as classroomRoutes };

