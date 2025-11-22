import { Router } from 'express';
import { DownloadsController } from '../controllers/downloads.controller';

const router = Router();
const downloadsController = new DownloadsController();

/**
 * @swagger
 * /downloads/yantra/{id}:
 *   get:
 *     summary: Get download URL for Yantra
 *     description: Generates a signed URL for static model data (STL/OBJ/PDF)
 *     tags: [Downloads]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: file_type
 *         required: true
 *         schema:
 *           type: string
 *           enum: [STL, JSON, PDF]
 *     responses:
 *       200:
 *         description: Download URL
 */
router.get('/yantra/:id', downloadsController.getYantraDownload);

export { router as downloadsRoutes };

