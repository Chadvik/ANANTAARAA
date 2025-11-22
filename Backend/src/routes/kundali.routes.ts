import { Router } from 'express';
import { KundaliController } from '../controllers/kundali.controller';
import { body } from 'express-validator';
import { validateRequest } from '../middlewares/validation';

const router = Router();
const kundaliController = new KundaliController();

/**
 * @swagger
 * /kundali/generate:
 *   post:
 *     summary: Generate Kundali
 *     description: Generates a Vedic chart based on birth details
 *     tags: [Kundali]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - dob
 *               - time
 *               - latitude
 *               - longitude
 *             properties:
 *               name:
 *                 type: string
 *               dob:
 *                 type: string
 *                 format: date
 *               time:
 *                 type: string
 *                 format: time
 *               latitude:
 *                 type: number
 *               longitude:
 *                 type: number
 *     responses:
 *       200:
 *         description: Kundali generated
 */
router.post(
  '/generate',
  validateRequest([
    body('name').notEmpty().withMessage('Name is required'),
    body('dob').isISO8601().withMessage('Valid date of birth is required'),
    body('time').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid time is required'),
    body('latitude').isFloat().withMessage('Latitude is required'),
    body('longitude').isFloat().withMessage('Longitude is required')
  ]),
  kundaliController.generate
);

export { router as kundaliRoutes };

