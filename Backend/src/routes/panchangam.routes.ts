import { Router } from 'express';
import { PanchangamController } from '../controllers/panchangam.controller';

const router = Router();
const panchangamController = new PanchangamController();

/**
 * @swagger
 * /panchangam/daily:
 *   get:
 *     summary: Get daily Panchangam
 *     description: |
 *       Retrieves comprehensive daily Hindu Panchangam data including Tithi, Nakshatra, Yoga, Karana, Vara,
 *       sunrise/sunset times, auspicious/inauspicious times (Muhurta), planetary positions, and more.
 *       Uses Swiss Ephemeris for accurate astronomical calculations.
 *     tags: [Panchangam]
 *     parameters:
 *       - in: query
 *         name: latitude
 *         required: true
 *         schema:
 *           type: number
 *           format: float
 *         description: "[REQUIRED] Latitude of the location (-90 to 90)"
 *         example: 12.9716
 *       - in: query
 *         name: longitude
 *         required: true
 *         schema:
 *           type: number
 *           format: float
 *         description: "[REQUIRED] Longitude of the location (-180 to 180)"
 *         example: 77.5946
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *           format: date
 *         description: "[OPTIONAL] Date in YYYY-MM-DD format. Defaults to today if not provided."
 *         example: "2025-11-22"
 *       - in: query
 *         name: elevation
 *         schema:
 *           type: number
 *           format: float
 *         description: "[OPTIONAL] Elevation in meters above sea level. Defaults to 0."
 *         example: 920
 *       - in: query
 *         name: timezone
 *         schema:
 *           type: string
 *         description: "[OPTIONAL] IANA timezone string for time formatting. Defaults to 'Asia/Kolkata'."
 *         example: "Asia/Kolkata"
 *     responses:
 *       200:
 *         description: Daily Panchangam data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     date:
 *                       type: string
 *                       format: date
 *                       example: "2025-11-22"
 *                     location:
 *                       type: object
 *                       properties:
 *                         latitude:
 *                           type: number
 *                           example: 12.9716
 *                         longitude:
 *                           type: number
 *                           example: 77.5946
 *                         elevation:
 *                           type: number
 *                           example: 920
 *                     tithi:
 *                       type: object
 *                       properties:
 *                         current:
 *                           type: object
 *                           properties:
 *                             name:
 *                               type: string
 *                               example: "Dashami"
 *                             starts:
 *                               type: string
 *                               example: "10:04"
 *                         transitions:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               name:
 *                                 type: string
 *                                 example: "Ekadashi"
 *                               starts:
 *                                 type: string
 *                                 example: "09:12"
 *                         isEkadashi:
 *                           type: boolean
 *                     nakshatra:
 *                       type: object
 *                       properties:
 *                         current:
 *                           type: object
 *                           properties:
 *                             name:
 *                               type: string
 *                               example: "Uttara Bhadrapada"
 *                             starts:
 *                               type: string
 *                               example: "23:13"
 *                         transitions:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               name:
 *                                 type: string
 *                                 example: "Revati"
 *                               starts:
 *                                 type: string
 *                                 example: "22:34"
 *                     yoga:
 *                       type: object
 *                       properties:
 *                         current:
 *                           type: object
 *                           properties:
 *                             name:
 *                               type: string
 *                               example: "Vajra"
 *                             until:
 *                               type: string
 *                               example: "12:32"
 *                         transitions:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               name:
 *                                 type: string
 *                                 example: "Siddhi"
 *                               starts:
 *                                 type: string
 *                                 example: "12:32"
 *                     karana:
 *                       type: object
 *                       properties:
 *                         current:
 *                           type: string
 *                           example: "Gara"
 *                         transitions:
 *                           type: array
 *                     vara:
 *                       type: object
 *                       properties:
 *                         index:
 *                           type: integer
 *                         name:
 *                           type: string
 *                           example: "Saturday"
 *                     sun:
 *                       type: object
 *                       properties:
 *                         sunrise:
 *                           type: string
 *                           example: "06:13"
 *                         sunset:
 *                           type: string
 *                           example: "17:52"
 *                         range:
 *                           type: string
 *                           example: "06:13 - 17:52"
 *                     moon:
 *                       type: object
 *                       properties:
 *                         moonrise:
 *                           type: string
 *                           example: "14:38"
 *                         moonset:
 *                           type: string
 *                           example: "02:49"
 *                         range:
 *                           type: string
 *                           example: "14:38 - 02:49"
 *                     rahuKalam:
 *                       type: object
 *                       nullable: true
 *                       properties:
 *                         start:
 *                           type: string
 *                           example: "09:08"
 *                         end:
 *                           type: string
 *                           example: "10:35"
 *                         range:
 *                           type: string
 *                           example: "09:08 - 10:35"
 *                     planetaryPositions:
 *                       type: object
 *                       properties:
 *                         sun:
 *                           type: object
 *                           properties:
 *                             rashiName:
 *                               type: string
 *                               example: "Scorpio"
 *                             degree:
 *                               type: number
 *                         moon:
 *                           type: object
 *                         mars:
 *                           type: object
 *                         mercury:
 *                           type: object
 *                         jupiter:
 *                           type: object
 *                         venus:
 *                           type: object
 *                         saturn:
 *                           type: object
 *       400:
 *         description: Invalid parameters
 */
router.get('/daily', panchangamController.getDaily);

/**
 * @swagger
 * /panchangam/monthly:
 *   get:
 *     summary: Get monthly Panchangam
 *     description: |
 *       Retrieves Panchangam data for all days in a specified month.
 *       Includes Tithi, Nakshatra, Yoga, Karana, Vara, and sunrise/sunset times for each day.
 *     tags: [Panchangam]
 *     parameters:
 *       - in: query
 *         name: latitude
 *         required: true
 *         schema:
 *           type: number
 *           format: float
 *         description: "[REQUIRED] Latitude of the location"
 *         example: 12.9716
 *       - in: query
 *         name: longitude
 *         required: true
 *         schema:
 *           type: number
 *           format: float
 *         description: "[REQUIRED] Longitude of the location"
 *         example: 77.5946
 *       - in: query
 *         name: year
 *         schema:
 *           type: integer
 *         description: "[OPTIONAL] Year (defaults to current year)"
 *         example: 2025
 *       - in: query
 *         name: month
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 12
 *         description: "[OPTIONAL] Month (1-12, defaults to current month)"
 *         example: 11
 *       - in: query
 *         name: elevation
 *         schema:
 *           type: number
 *           format: float
 *         description: "[OPTIONAL] Elevation in meters (defaults to 0)"
 *         example: 920
 *     responses:
 *       200:
 *         description: Monthly Panchangam data retrieved successfully
 *       400:
 *         description: Invalid parameters
 */
router.get('/monthly', panchangamController.getMonthly);

/**
 * @swagger
 * /panchangam/ekadashi:
 *   get:
 *     summary: Get upcoming Ekadashi dates
 *     description: |
 *       Retrieves upcoming Ekadashi dates (11th and 26th Tithi) for a specific location.
 *       Ekadashi is an important fasting day in Hinduism, occurring twice a month.
 *     tags: [Panchangam]
 *     parameters:
 *       - in: query
 *         name: latitude
 *         required: true
 *         schema:
 *           type: number
 *           format: float
 *         description: "[REQUIRED] Latitude of the location"
 *         example: 12.9716
 *       - in: query
 *         name: longitude
 *         required: true
 *         schema:
 *           type: number
 *           format: float
 *         description: "[REQUIRED] Longitude of the location"
 *         example: 77.5946
 *       - in: query
 *         name: start_date
 *         schema:
 *           type: string
 *           format: date
 *         description: "[OPTIONAL] Start date to search from (YYYY-MM-DD). Defaults to today."
 *         example: "2025-11-22"
 *       - in: query
 *         name: count
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 24
 *           default: 12
 *         description: "[OPTIONAL] Number of Ekadashi dates to return (default: 12, max: 24)"
 *         example: 12
 *       - in: query
 *         name: elevation
 *         schema:
 *           type: number
 *           format: float
 *         description: "[OPTIONAL] Elevation in meters (defaults to 0)"
 *         example: 920
 *     responses:
 *       200:
 *         description: Ekadashi dates retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     location:
 *                       type: object
 *                     ekadashiDates:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           date:
 *                             type: string
 *                             format: date
 *                           tithi:
 *                             type: object
 *                             properties:
 *                               index:
 *                                 type: integer
 *                               name:
 *                                 type: string
 *                               type:
 *                                 type: string
 *                                 example: "Shukla Paksha Ekadashi"
 *                           nakshatra:
 *                             type: object
 *                           sunrise:
 *                             type: string
 *                             format: date-time
 *                           sunset:
 *                             type: string
 *                             format: date-time
 *                     total:
 *                       type: integer
 *                       example: 12
 *       400:
 *         description: Invalid parameters
 */
router.get('/ekadashi', panchangamController.getEkadashi);

/**
 * @swagger
 * /panchangam/insights:
 *   get:
 *     summary: Get daily insights and events
 *     description: |
 *       Retrieves daily Hindu calendar events and insights including Ekadashi, Purnima, Amavasya,
 *       and special Nakshatras. If latitude and longitude are provided, calculates location-specific events.
 *     tags: [Panchangam]
 *     parameters:
 *       - in: query
 *         name: latitude
 *         schema:
 *           type: number
 *           format: float
 *         description: "[OPTIONAL] Latitude of the location. If provided, calculates location-specific events."
 *         example: 12.9716
 *       - in: query
 *         name: longitude
 *         schema:
 *           type: number
 *           format: float
 *         description: "[OPTIONAL] Longitude of the location. If provided, calculates location-specific events."
 *         example: 77.5946
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *           format: date
 *         description: "[OPTIONAL] Date in YYYY-MM-DD format. Defaults to today."
 *         example: "2025-11-22"
 *     responses:
 *       200:
 *         description: Daily insights retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     insights:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           type:
 *                             type: string
 *                             enum: [ekadashi, purnima, amavasya, nakshatra]
 *                             example: "ekadashi"
 *                           title:
 *                             type: string
 *                             example: "Ekadashi"
 *                           subtitle:
 *                             type: string
 *                             example: "Ekadashi"
 *                           description:
 *                             type: string
 *                             example: "Shukla Paksha Ekadashi - Fasting day for Lord Vishnu"
 *                           date:
 *                             type: string
 *                             format: date
 *                     date:
 *                       type: string
 *                       format: date
 *       400:
 *         description: Invalid parameters
 */
router.get('/insights', panchangamController.getInsights);

export { router as panchangamRoutes };
