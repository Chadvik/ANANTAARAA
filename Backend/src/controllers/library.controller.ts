import { Request, Response, NextFunction } from 'express';
import { LibraryItemModel } from '../models/library.model';
import { asyncHandler, CustomError } from '../middlewares/errorHandler';
import fs from 'fs';
import path from 'path';

export class LibraryController {
  
  /**
   * Get all library items
   */
  getAllItems = asyncHandler(async (req: Request, res: Response) => {
    const { category, type } = req.query;
    
    const query: any = {};
    if (category && category !== 'All') query.category = category;
    if (type && type !== 'All') query.type = type;

    const items = await LibraryItemModel.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: items.length,
      data: items
    });
  });

  /**
   * Add new item
   */
  addItem = asyncHandler(async (req: Request, res: Response) => {
    const { title, type, linkUrl, description, category } = req.body;
    let finalUrl = linkUrl;

    if (type === 'pdf' && req.file) {
      finalUrl = `/uploads/library/${req.file.filename}`;
    } else if (type === 'pdf' && !linkUrl) {
      throw new CustomError('Please upload a PDF file or provide a URL', 400);
    }

    const newItem = await LibraryItemModel.create({
      title,
      type,
      url: finalUrl,
      description,
      category
    });

    res.status(201).json({
      success: true,
      message: 'Library resource added successfully',
      data: newItem
    });
  });

  /**
   * Update item (Admin Only) - NEW FEATURE
   * PUT /api/v1/library/:id
   */
  updateItem = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { title, type, linkUrl, description, category } = req.body;
    
    const item = await LibraryItemModel.findById(id);
    if (!item) {
      throw new CustomError('Item not found', 404);
    }

    // Update basic fields
    if (title) item.title = title;
    if (description) item.description = description;
    if (category) item.category = category;
    
    // Update Type & URL logic
    if (type) item.type = type;

    // Handle File Replacement
    if (item.type === 'pdf') {
       if (req.file) {
          // Delete old file if it exists locally to save space
          if (item.url && item.url.startsWith('/uploads/')) {
             const oldPath = path.join(process.cwd(), item.url);
             if (fs.existsSync(oldPath)) {
                try { fs.unlinkSync(oldPath); } catch (err) { console.error("Failed to delete old file", err); }
             }
          }
          // Set new URL
          item.url = `/uploads/library/${req.file.filename}`;
       }
    } else if ((item.type === 'article' || item.type === 'link') && linkUrl) {
       item.url = linkUrl;
    }

    await item.save();

    res.status(200).json({
      success: true,
      message: 'Resource updated successfully',
      data: item
    });
  });

  /**
   * Delete item
   */
  deleteItem = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const item = await LibraryItemModel.findById(id);

    if (!item) {
      throw new CustomError('Item not found', 404);
    }

    if (item.type === 'pdf' && item.url.startsWith('/uploads/')) {
      const filePath = path.join(process.cwd(), item.url);
      if (fs.existsSync(filePath)) {
        try { fs.unlinkSync(filePath); } catch (err) { console.error("Failed to delete file", err); }
      }
    }

    await item.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Resource deleted successfully'
    });
  });
}