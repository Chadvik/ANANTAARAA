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
}

