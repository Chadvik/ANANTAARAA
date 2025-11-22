import { Router } from 'express';
import { PanchangamController } from '../controllers/panchangam.controller';

const router = Router();
const panchangamController = new PanchangamController();

/**
 * @swagger
 * /panchangam/daily:
 *   get:
 *     summary: Get daily Panchangam
 *     description: Retrieves daily current astronomical data
 *     tags: [Panchangam]
 *     parameters:
 *       - in: query
 *         name: latitude
 *         required: true
 *         schema:
 *           type: number
 *         description: Latitude
 *       - in: query
 *         name: longitude
 *         required: true
 *         schema:
 *           type: number
 *         description: Longitude
 *     responses:
 *       200:
 *         description: Daily panchangam data
 */
router.get('/daily', panchangamController.getDaily);

/**
 * @swagger
 * /panchangam/insights:
 *   get:
 *     summary: Get Panchangam insights
 *     description: Retrieves the list of Insights/Occasions
 *     tags: [Panchangam]
 *     responses:
 *       200:
 *         description: List of insights
 */
router.get('/insights', panchangamController.getInsights);

export { router as panchangamRoutes };

