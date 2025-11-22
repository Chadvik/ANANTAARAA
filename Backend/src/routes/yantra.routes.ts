import { Router } from 'express';
import { YantraController } from '../controllers/yantra.controller';

/**
 * Yantra Routes
 * Handles Yantra/Instrument endpoints
 */

const router = Router();
const yantraController = new YantraController();

/**
 * @swagger
 * /yantras:
 *   get:
 *     summary: Get list of Yantras
 *     description: Retrieves the list of instruments for Scientist/Explorer carousel/list
 *     tags: [Yantras]
 *     parameters:
 *       - in: query
 *         name: mode
 *         schema:
 *           type: string
 *           enum: [heritage, scientist]
 *         description: Filter by mode (heritage or scientist)
 *       - in: query
 *         name: search_term
 *         schema:
 *           type: string
 *         description: Search term to filter yantras
 *     responses:
 *       200:
 *         description: List of yantras
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     yantras:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                           name:
 *                             type: string
 *                           subtitle:
 *                             type: string
 *                           img_url:
 *                             type: string
 *                           tags:
 *                             type: array
 *                             items:
 *                               type: string
 */
router.get('/', yantraController.getYantras);

/**
 * @swagger
 * /yantras/{id}:
 *   get:
 *     summary: Get Yantra details
 *     description: Retrieves all detailed data for a specific Yantra
 *     tags: [Yantras]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Yantra ID
 *     responses:
 *       200:
 *         description: Yantra details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     yantra:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                         name:
 *                           type: string
 *                         full_description:
 *                           type: string
 *                         image_gallery:
 *                           type: array
 *                           items:
 *                             type: string
 *                         details:
 *                           type: object
 *                           properties:
 *                             theory:
 *                               type: string
 *                             formula:
 *                               type: string
 *                             dimensions:
 *                               type: string
 *                             materials:
 *                               type: string
 *                             accuracy:
 *                               type: string
 *       404:
 *         description: Yantra not found
 */
router.get('/:id', yantraController.getYantraById);

export { router as yantraRoutes };

