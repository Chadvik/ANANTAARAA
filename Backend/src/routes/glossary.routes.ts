import { Router } from "express";
import {
  getGlossaryTermById,
  listGlossaryTerms,
} from "../controllers/glossary.controller";

/**
 * Glossary Routes
 * Handles glossary term endpoints for scientific and heritage terminology
 */

const router = Router();

/**
 * @swagger
 * /glossary:
 *   get:
 *     summary: Get list of glossary terms
 *     description: Retrieves all glossary terms with optional search functionality. Supports searching by term, meaning, or description.
 *     tags: [Glossary]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search term to filter glossary terms (searches in term, meaning, and description fields)
 *         example: astronomy
 *     responses:
 *       200:
 *         description: List of glossary terms
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/GlossaryTerm'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/", listGlossaryTerms);

/**
 * @swagger
 * /glossary/{id}:
 *   get:
 *     summary: Get glossary term by ID
 *     description: Retrieves detailed information for a specific glossary term by its MongoDB ID
 *     tags: [Glossary]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Glossary term MongoDB ID
 *         example: 507f1f77bcf86cd799439011
 *     responses:
 *       200:
 *         description: Glossary term details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/GlossaryTerm'
 *       404:
 *         description: Glossary term not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Glossary term not found
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/:id", getGlossaryTermById);

export default router;


