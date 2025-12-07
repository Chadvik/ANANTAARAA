import { Request, Response, NextFunction } from "express";
import { GlossaryTerm } from "../models/glossaryTerm.model";
import { CustomError } from "../middlewares/errorHandler";
import mongoose from "mongoose";

export const listGlossaryTerms = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { search } = req.query;
    const query: Record<string, unknown> = {};

    if (search && typeof search === "string" && search.trim().length > 0) {
      query.$or = [
        { term: { $regex: search.trim(), $options: "i" } },
        { meaning: { $regex: search.trim(), $options: "i" } },
        { description: { $regex: search.trim(), $options: "i" } },
      ];
    }

    const terms = await GlossaryTerm.find(query)
      .sort({ term: 1 })
      .limit(200)
      .lean();

    res.json({ data: terms });
  } catch (error) {
    next(error);
  }
};

export const getGlossaryTermById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const term = await GlossaryTerm.findById(id).lean();

    if (!term) {
      return res.status(404).json({ message: "Glossary term not found" });
    }

    res.json({ data: term });
  } catch (error) {
    next(error);
  }
};

export const createGlossaryTerm = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { term, meaning, description, formula, objective, pictureUrl, videoUrl, tags } = req.body;

    // Validate required fields
    if (!term || !meaning) {
      throw new CustomError('Term and meaning are required', 400);
    }

    // Check if term already exists
    const existingTerm = await GlossaryTerm.findOne({ term: term.trim() });
    if (existingTerm) {
      throw new CustomError('Glossary term with this name already exists', 400);
    }

    const newTerm = await GlossaryTerm.create({
      term: term.trim(),
      meaning: meaning.trim(),
      description: description?.trim(),
      formula: formula?.trim(),
      objective: objective?.trim(),
      pictureUrl: pictureUrl?.trim(),
      videoUrl: videoUrl?.trim(),
      tags: tags || []
    });

    res.status(201).json({
      success: true,
      message: 'Glossary term created successfully',
      data: newTerm
    });
  } catch (error) {
    next(error);
  }
};

export const updateGlossaryTerm = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const { term, meaning, description, formula, objective, pictureUrl, videoUrl, tags } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new CustomError('Invalid glossary term ID', 400);
    }

    const existingTerm = await GlossaryTerm.findById(id);
    if (!existingTerm) {
      throw new CustomError('Glossary term not found', 404);
    }

    // If term name is being updated, check if it's available (unless it's the same term)
    if (term && term.trim() !== existingTerm.term) {
      const termExists = await GlossaryTerm.findOne({ 
        term: term.trim(),
        _id: { $ne: id }
      });
      if (termExists) {
        throw new CustomError('Glossary term with this name already exists', 400);
      }
    }

    // Build update object
    const updateData: any = {};
    if (term !== undefined) updateData.term = term.trim();
    if (meaning !== undefined) updateData.meaning = meaning.trim();
    if (description !== undefined) updateData.description = description?.trim();
    if (formula !== undefined) updateData.formula = formula?.trim();
    if (objective !== undefined) updateData.objective = objective?.trim();
    if (pictureUrl !== undefined) updateData.pictureUrl = pictureUrl?.trim();
    if (videoUrl !== undefined) updateData.videoUrl = videoUrl?.trim();
    if (tags !== undefined) updateData.tags = tags;

    const updatedTerm = await GlossaryTerm.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Glossary term updated successfully',
      data: updatedTerm
    });
  } catch (error) {
    next(error);
  }
};

export const deleteGlossaryTerm = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new CustomError('Invalid glossary term ID', 400);
    }

    const term = await GlossaryTerm.findById(id);
    if (!term) {
      throw new CustomError('Glossary term not found', 404);
    }

    await GlossaryTerm.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Glossary term deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};


