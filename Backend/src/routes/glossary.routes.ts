import { Router } from "express";
import {
  getGlossaryTermById,
  listGlossaryTerms,
  createGlossaryTerm,
  updateGlossaryTerm,
  deleteGlossaryTerm,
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

/**
 * @swagger
 * /glossary:
 *   post:
 *     summary: Create a new glossary term
 *     description: Creates a new glossary term with term, meaning, and optional fields
 *     tags: [Glossary, New APIs]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - term
 *               - meaning
 *             properties:
 *               term:
 *                 type: string
 *                 description: The glossary term name
 *                 example: "Nakshatra"
 *               meaning:
 *                 type: string
 *                 description: Short meaning of the term
 *                 example: "Lunar mansion"
 *               description:
 *                 type: string
 *                 description: Detailed description
 *               formula:
 *                 type: string
 *                 description: Mathematical formula if applicable
 *               objective:
 *                 type: string
 *                 description: Objective or purpose
 *               pictureUrl:
 *                 type: string
 *                 description: URL to picture
 *               videoUrl:
 *                 type: string
 *                 description: URL to video
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Tags for categorization
 *     responses:
 *       201:
 *         description: Glossary term created successfully
 *       400:
 *         description: Validation error or term already exists
 */
router.post("/", createGlossaryTerm);

/**
 * @swagger
 * /glossary/{id}:
 *   put:
 *     summary: Update a glossary term
 *     description: Updates an existing glossary term. All fields are optional.
 *     tags: [Glossary, New APIs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Glossary term MongoDB ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               term:
 *                 type: string
 *               meaning:
 *                 type: string
 *               description:
 *                 type: string
 *               formula:
 *                 type: string
 *               objective:
 *                 type: string
 *               pictureUrl:
 *                 type: string
 *               videoUrl:
 *                 type: string
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Glossary term updated successfully
 *       400:
 *         description: Validation error or term name already exists
 *       404:
 *         description: Glossary term not found
 */
router.put("/:id", updateGlossaryTerm);

/**
 * @swagger
 * /glossary/{id}:
 *   delete:
 *     summary: Delete a glossary term
 *     description: Deletes a glossary term by its MongoDB ID
 *     tags: [Glossary, New APIs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Glossary term MongoDB ID
 *     responses:
 *       200:
 *         description: Glossary term deleted successfully
 *       404:
 *         description: Glossary term not found
 */
router.delete("/:id", deleteGlossaryTerm);

export default router;


