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
 *         description: "[REQUIRED] Yantra ID for the simulation"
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
 *                 description: |
 *                   [REQUIRED] Latitude coordinate (decimal degrees).
 *                   Range: -90 to 90
 *                 example: 28.6139
 *               longitude:
 *                 type: number
 *                 description: |
 *                   [REQUIRED] Longitude coordinate (decimal degrees).
 *                   Range: -180 to 180
 *                 example: 77.2090
 *               time_offset_min:
 *                 type: integer
 *                 description: |
 *                   [OPTIONAL] Time offset in minutes from current time.
 *                   Used for time slider functionality. Default: 0
 *                 example: 30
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
 *                 description: |
 *                   [REQUIRED] Array of Yantra IDs to compare.
 *                   Must contain at least one Yantra ID.
 *                 example: ["yantra1", "yantra2"]
 *               locations:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - lat
 *                     - lon
 *                   properties:
 *                     lat:
 *                       type: number
 *                       description: "[REQUIRED] Latitude coordinate (decimal degrees)"
 *                       example: 28.6139
 *                     lon:
 *                       type: number
 *                       description: "[REQUIRED] Longitude coordinate (decimal degrees)"
 *                       example: 77.2090
 *                 description: |
 *                   [REQUIRED] Array of location objects.
 *                   Each location must have lat and lon. Must contain at least one location.
 *                 example: [{"lat": 28.6139, "lon": 77.2090}]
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

