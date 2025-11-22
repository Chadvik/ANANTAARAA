import { Router } from 'express';
import { StellariumController } from '../controllers/stellarium.controller';

const router = Router();
const stellariumController = new StellariumController();

/**
 * @swagger
 * /stellarium/sky-data:
 *   get:
 *     summary: Get sky map data
 *     description: Retrieves real-time or historical sky map data for a location
 *     tags: [Stellarium]
 *     parameters:
 *       - in: query
 *         name: latitude
 *         required: true
 *         schema:
 *           type: number
 *       - in: query
 *         name: longitude
 *         required: true
 *         schema:
 *           type: number
 *       - in: query
 *         name: timestamp
 *         schema:
 *           type: string
 *           format: date-time
 *     responses:
 *       200:
 *         description: Sky map data
 */
router.get('/sky-data', stellariumController.getSkyData);

export { router as stellariumRoutes };

