import { Router } from 'express';
import { getAstronomyToday, getStoredAstronomy } from '../controllers/astronomy.controller';

const router = Router();

/**
 * @swagger
 * tags:
 *   - name: Astronomy
 *     description: Astronomy events and visibility information
 */

/**
 * @swagger
 * /astronomy/daily:
 *   get:
 *     summary: Fetch astronomy data for a given date and location
 *     description: >
 *       Calls external AstronomyAPI (bodies/positions) and NASA APOD for the given date and location,
 *       stores/merges the results in Firebase Firestore, and returns the stored document.
 *     tags: [Astronomy]
 *     parameters:
 *       - in: query
 *         name: lat
 *         required: true
 *         schema:
 *           type: number
 *         description: Latitude in decimal degrees
 *       - in: query
 *         name: lon
 *         required: true
 *         schema:
 *           type: number
 *         description: Longitude in decimal degrees
 *       - in: query
 *         name: date
 *         required: false
 *         schema:
 *           type: string
 *           format: date
 *         description: Date in YYYY-MM-DD format. Defaults to today if omitted.
 *     responses:
 *       200:
 *         description: Combined astronomy data fetched and stored successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AstronomyResponse'
 *       400:
 *         description: Invalid or missing query parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       502:
 *         description: Upstream AstronomyAPI or NASA API failed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/daily', getAstronomyToday);

/**
 * @swagger
 * /astronomy/stored:
 *   get:
 *     summary: Get previously stored astronomy data from Firebase
 *     description: >
 *       Returns astronomy data for the given date and location from Firebase Firestore only.
 *       Does not call external APIs. Returns 404 if nothing is stored.
 *     tags: [Astronomy]
 *     parameters:
 *       - in: query
 *         name: lat
 *         required: true
 *         schema:
 *           type: number
 *         description: Latitude in decimal degrees
 *       - in: query
 *         name: lon
 *         required: true
 *         schema:
 *           type: number
 *         description: Longitude in decimal degrees
 *       - in: query
 *         name: date
 *         required: false
 *         schema:
 *           type: string
 *           format: date
 *         description: Date in YYYY-MM-DD format. Defaults to today if omitted.
 *     responses:
 *       200:
 *         description: Stored astronomy data found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AstronomyResponse'
 *       400:
 *         description: Invalid or missing query parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: No stored astronomy data for the given parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/stored', getStoredAstronomy);

export const astronomyRoutes = router;

