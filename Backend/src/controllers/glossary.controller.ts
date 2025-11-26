import { Request, Response, NextFunction } from "express";
import { GlossaryTerm } from "../models/glossaryTerm.model";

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


