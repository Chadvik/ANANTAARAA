import { Router, Request, Response } from 'express';
import { CommunityController } from '../controllers/community.controller';

const router = Router();
const communityController = new CommunityController();

/**
 * @swagger
 * /attachments/{path}:
 *   get:
 *     summary: Get attachment/file by path
 *     description: |
 *       Retrieves a file/attachment by its path. The path should be the filename as returned in post/comment file URLs.
 *       Example: If post returns file URL "/uploads/community/photo-1234567890-123456789.jpg",
 *       use path "photo-1234567890-123456789.jpg" to get the file.
 *       
 *       **Security:** Path traversal attacks are prevented. Only files in the uploads/community directory can be accessed.
 *     tags: [Community]
 *     parameters:
 *       - in: path
 *         name: path
 *         required: true
 *         schema:
 *           type: string
 *         description: "[REQUIRED] File path/filename (e.g., 'photo-1234567890-123456789.jpg')"
 *         example: "photo-1234567890-123456789.jpg"
 *     responses:
 *       200:
 *         description: File retrieved successfully
 *         content:
 *           application/octet-stream:
 *             schema:
 *               type: string
 *               format: binary
 *         headers:
 *           Content-Type:
 *             schema:
 *               type: string
 *             description: MIME type of the file (e.g., image/jpeg, video/mp4, application/pdf)
 *             example: "image/jpeg"
 *           Content-Length:
 *             schema:
 *               type: integer
 *             description: Size of the file in bytes
 *             example: 1024000
 *           Content-Disposition:
 *             schema:
 *               type: string
 *             description: File disposition header
 *             example: "inline; filename=\"photo-1234567890-123456789.jpg\""
 *       400:
 *         description: Invalid file path
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Invalid file path"
 *       404:
 *         description: File not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "File not found"
 */
// Handle OPTIONS preflight requests explicitly
router.options('/:path', (req, res) => {
  res.status(204).end();
});

router.get('/:path', communityController.getAttachment);

export { router as attachmentsRoutes };

