import { Router } from 'express';
import { AIController } from '../controllers/ai.controller';
import { body } from 'express-validator';
import { validateRequest } from '../middlewares/validation';

const router = Router();
const aiController = new AIController();

/**
 * @swagger
 * /ai/chat:
 *   post:
 *     summary: AI Chat
 *     description: Sends a user query to the contextual AI Voice Agent
 *     tags: [AI]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - prompt
 *             properties:
 *               prompt:
 *                 type: string
 *               context:
 *                 type: string
 *                 description: Current yantra_id or mode
 *     responses:
 *       200:
 *         description: AI response
 */
router.post(
  '/chat',
  validateRequest([body('prompt').notEmpty().withMessage('Prompt is required')]),
  aiController.chat
);

export { router as aiRoutes };

