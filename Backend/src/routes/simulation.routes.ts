import { Router } from 'express';
import { SimulationController } from '../controllers/simulation.controller';
import { body } from 'express-validator';
import { validateRequest } from '../middlewares/validation';

const router = Router();
const simulationController = new SimulationController();

/**
 * @swagger
 * /simulation/{yantra_id}/calculate:
 *   post:
 *     summary: Calculate simulation parameters
 *     description: Calculates real-time parameters based on position and time
 *     tags: [Simulation]
 *     parameters:
 *       - in: path
 *         name: yantra_id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - latitude
 *               - longitude
 *             properties:
 *               latitude:
 *                 type: number
 *               longitude:
 *                 type: number
 *               time_offset_min:
 *                 type: integer
 *                 description: Time slider value in minutes
 *     responses:
 *       200:
 *         description: Calculation results
 */
router.post(
  '/:yantra_id/calculate',
  validateRequest([
    body('latitude').isFloat().withMessage('Latitude is required'),
    body('longitude').isFloat().withMessage('Longitude is required')
  ]),
  simulationController.calculate
);

/**
 * @swagger
 * /simulation/compare:
 *   post:
 *     summary: Compare multiple Yantras
 *     description: Runs a batch comparison between multiple Yantras/locations
 *     tags: [Simulation]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - yantra_ids
 *               - locations
 *             properties:
 *               yantra_ids:
 *                 type: array
 *                 items:
 *                   type: string
 *               locations:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     lat:
 *                       type: number
 *                     lon:
 *                       type: number
 *     responses:
 *       200:
 *         description: Comparison data
 */
router.post(
  '/compare',
  validateRequest([
    body('yantra_ids').isArray().withMessage('Yantra IDs array is required'),
    body('locations').isArray().withMessage('Locations array is required')
  ]),
  simulationController.compare
);

export { router as simulationRoutes };

