import { YantraModel } from '../models/yantra.model';
import { CustomError } from '../middlewares/errorHandler';
import mongoose from 'mongoose';

/**
 * Yantra Service
 * Business logic for Yantra/Instrument data
 */

export class YantraService {
  /**
   * Get list of yantras
   */
  async getYantras(mode?: 'heritage' | 'scientist', searchTerm?: string): Promise<any[]> {
    const query: any = {};
    
    if (mode) {
      query.$or = [
        { mode: mode },
        { mode: 'both' }
      ];
    }

    let yantras;
    if (searchTerm) {
      // Use text search if available, otherwise use regex
      yantras = await YantraModel.find({
        ...query,
        $or: [
          { name: { $regex: searchTerm, $options: 'i' } },
          { subtitle: { $regex: searchTerm, $options: 'i' } },
          { tags: { $in: [new RegExp(searchTerm, 'i')] } }
        ]
      });
    } else {
      yantras = await YantraModel.find(query);
    }

    return yantras.map(y => ({
      id: y._id.toString(),
      name: y.name,
      subtitle: y.subtitle,
      img_url: y.imgUrl,
      tags: y.tags
    }));
  }

  /**
   * Get yantra by ID with full details
   */
  async getYantraById(id: string): Promise<any> {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new CustomError('Invalid yantra ID', 400);
    }

    const yantra = await YantraModel.findById(id);
    if (!yantra) {
      throw new CustomError('Yantra not found', 404);
    }

    return {
      id: yantra._id.toString(),
      name: yantra.name,
      full_description: yantra.fullDescription,
      image_gallery: yantra.imageGallery,
      details: yantra.details
    };
  }

  /**
   * Create a new yantra
   */
  async createYantra(yantraData: {
    name: string;
    subtitle?: string;
    img_url: string;
    tags?: string[];
    full_description: string;
    image_gallery?: string[];
    details: {
      theory: string;
      formula?: string;
      materials?: string;
      accuracy?: string;
    };
    mode?: 'heritage' | 'scientist' | 'both';
  }): Promise<any> {
    // Check if yantra with same name already exists
    const existingYantra = await YantraModel.findOne({ name: yantraData.name });
    if (existingYantra) {
      throw new CustomError('Yantra with this name already exists', 400);
    }

    // Create yantra
    const yantra = await YantraModel.create({
      name: yantraData.name,
      subtitle: yantraData.subtitle || '',
      imgUrl: yantraData.img_url,
      tags: yantraData.tags || [],
      fullDescription: yantraData.full_description,
      imageGallery: yantraData.image_gallery || [],
      details: yantraData.details,
      mode: yantraData.mode || 'both'
    });

    return {
      id: yantra._id.toString(),
      name: yantra.name,
      subtitle: yantra.subtitle,
      img_url: yantra.imgUrl,
      tags: yantra.tags,
      full_description: yantra.fullDescription,
      image_gallery: yantra.imageGallery,
      details: yantra.details,
      mode: yantra.mode
    };
  }

  /**
   * Update a yantra
   */
  async updateYantra(
    id: string,
    yantraData: {
      name?: string;
      subtitle?: string;
      img_url?: string;
      tags?: string[];
      full_description?: string;
      image_gallery?: string[];
      details?: {
        theory?: string;
        formula?: string;
        materials?: string;
        accuracy?: string;
      };
      mode?: 'heritage' | 'scientist' | 'both';
    }
  ): Promise<any> {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new CustomError('Invalid yantra ID', 400);
    }

    const yantra = await YantraModel.findById(id);
    if (!yantra) {
      throw new CustomError('Yantra not found', 404);
    }

    // If name is being updated, check if it's available (unless it's the same yantra)
    if (yantraData.name && yantraData.name !== yantra.name) {
      const existingYantra = await YantraModel.findOne({ 
        name: yantraData.name,
        _id: { $ne: id }
      });
      if (existingYantra) {
        throw new CustomError('Yantra with this name already exists', 400);
      }
    }

    // Build update object
    const updateData: any = {};
    if (yantraData.name !== undefined) updateData.name = yantraData.name;
    if (yantraData.subtitle !== undefined) updateData.subtitle = yantraData.subtitle;
    if (yantraData.img_url !== undefined) updateData.imgUrl = yantraData.img_url;
    if (yantraData.tags !== undefined) updateData.tags = yantraData.tags;
    if (yantraData.full_description !== undefined) updateData.fullDescription = yantraData.full_description;
    if (yantraData.image_gallery !== undefined) updateData.imageGallery = yantraData.image_gallery;
    if (yantraData.details !== undefined) {
      // Merge details object
      updateData.details = {
        ...yantra.details.toObject(),
        ...yantraData.details
      };
    }
    if (yantraData.mode !== undefined) updateData.mode = yantraData.mode;

    const updatedYantra = await YantraModel.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    return {
      id: updatedYantra!._id.toString(),
      name: updatedYantra!.name,
      subtitle: updatedYantra!.subtitle,
      img_url: updatedYantra!.imgUrl,
      tags: updatedYantra!.tags,
      full_description: updatedYantra!.fullDescription,
      image_gallery: updatedYantra!.imageGallery,
      details: updatedYantra!.details,
      mode: updatedYantra!.mode
    };
  }

  /**
   * Delete a yantra
   */
  async deleteYantra(id: string): Promise<void> {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new CustomError('Invalid yantra ID', 400);
    }

    const yantra = await YantraModel.findById(id);
    if (!yantra) {
      throw new CustomError('Yantra not found', 404);
    }

    await YantraModel.findByIdAndDelete(id);
  }
}

