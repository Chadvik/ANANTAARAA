import { Router } from 'express';
import { body } from 'express-validator';
import { YantraController } from '../controllers/yantra.controller';
import { validateRequest } from '../middlewares/validation';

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
 * /yantras:
 *   post:
 *     summary: Create a new Yantra
 *     description: Creates a new astronomical instrument/yantra with all details
 *     tags: [Yantras]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - img_url
 *               - full_description
 *               - details
 *             properties:
 *               name:
 *                 type: string
 *                 description: Name of the yantra
 *                 example: Sundial
 *               subtitle:
 *                 type: string
 *                 description: Subtitle or short description
 *                 example: Ancient time-keeping instrument
 *               img_url:
 *                 type: string
 *                 description: Main image URL
 *                 example: https://example.com/images/sundial.jpg
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Tags for categorization
 *                 example: [time, ancient, astronomy]
 *               full_description:
 *                 type: string
 *                 description: Full detailed description
 *                 example: A sundial is a device that tells the time of day by the apparent position of the Sun in the sky.
 *               image_gallery:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Array of image URLs
 *                 example: [https://example.com/image1.jpg, https://example.com/image2.jpg]
 *               details:
 *                 type: object
 *                 required:
 *                   - theory
 *                 properties:
 *                   theory:
 *                     type: string
 *                     description: Theoretical explanation
 *                     example: The sundial works by casting a shadow...
 *                   formula:
 *                     type: string
 *                     description: Mathematical formula (optional)
 *                     example: angle = arctan(sin(latitude) * tan(hour_angle))
 *                   materials:
 *                     type: string
 *                     description: Materials used
 *                     example: Bronze, Stone
 *                   accuracy:
 *                     type: string
 *                     description: Accuracy specification
 *                     example: ±2 minutes
 *               mode:
 *                 type: string
 *                 enum: [heritage, scientist, both]
 *                 default: both
 *                 description: Mode availability
 *           example:
 *             name: Sundial
 *             subtitle: Ancient time-keeping instrument
 *             img_url: https://example.com/images/sundial.jpg
 *             tags: [time, ancient, astronomy]
 *             full_description: A sundial is a device that tells the time of day by the apparent position of the Sun in the sky.
 *             image_gallery: [https://example.com/image1.jpg, https://example.com/image2.jpg]
 *             details:
 *               theory: The sundial works by casting a shadow on a marked surface
 *               formula: angle = arctan(sin(latitude) * tan(hour_angle))
 *               materials: Bronze, Stone
 *               accuracy: ±2 minutes
 *             mode: both
 *     responses:
 *       201:
 *         description: Yantra created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Yantra created successfully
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
 *                         subtitle:
 *                           type: string
 *                         img_url:
 *                           type: string
 *                         tags:
 *                           type: array
 *                           items:
 *                             type: string
 *                         full_description:
 *                           type: string
 *                         image_gallery:
 *                           type: array
 *                           items:
 *                             type: string
 *                         details:
 *                           type: object
 *                         mode:
 *                           type: string
 *       400:
 *         description: Validation error or yantra already exists
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
  '/',
  validateRequest([
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('img_url').trim().notEmpty().withMessage('Image URL is required'),
    body('full_description').trim().notEmpty().withMessage('Full description is required'),
    body('details').isObject().withMessage('Details object is required'),
    body('details.theory').trim().notEmpty().withMessage('Theory is required in details'),
    body('mode').optional().isIn(['heritage', 'scientist', 'both']).withMessage('Mode must be heritage, scientist, or both')
  ]),
  yantraController.createYantra
);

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
 *                             materials:
 *                               type: string
 *                             accuracy:
 *                               type: string
 *       404:
 *         description: Yantra not found
 */
router.get('/:id', yantraController.getYantraById);

/**
 * @swagger
 * /yantras/{id}:
 *   put:
 *     summary: Update a Yantra
 *     description: Updates an existing astronomical instrument/yantra. All fields are optional.
 *     tags: [Yantras, New APIs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Yantra ID to update
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 description: Name of the yantra
 *               subtitle:
 *                 type: string
 *                 description: Subtitle or short description
 *               img_url:
 *                 type: string
 *                 description: Main image URL
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Tags for categorization
 *               full_description:
 *                 type: string
 *                 description: Full detailed description
 *               image_gallery:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Array of image URLs
 *               details:
 *                 type: object
 *                 properties:
 *                   theory:
 *                     type: string
 *                   formula:
 *                     type: string
 *                   materials:
 *                     type: string
 *                   accuracy:
 *                     type: string
 *               mode:
 *                 type: string
 *                 enum: [heritage, scientist, both]
 *                 description: Mode availability
 *     responses:
 *       200:
 *         description: Yantra updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Yantra updated successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     yantra:
 *                       type: object
 *       400:
 *         description: Validation error or yantra name already exists
 *       404:
 *         description: Yantra not found
 */
router.put(
  '/:id',
  validateRequest([
    body('mode').optional().isIn(['heritage', 'scientist', 'both']).withMessage('Mode must be heritage, scientist, or both')
  ]),
  yantraController.updateYantra
);

/**
 * @swagger
 * /yantras/{id}:
 *   delete:
 *     summary: Delete a Yantra
 *     description: Deletes an astronomical instrument/yantra by its ID
 *     tags: [Yantras, New APIs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Yantra ID to delete
 *     responses:
 *       200:
 *         description: Yantra deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Yantra deleted successfully
 *       404:
 *         description: Yantra not found
 */
router.delete('/:id', yantraController.deleteYantra);

export { router as yantraRoutes };

