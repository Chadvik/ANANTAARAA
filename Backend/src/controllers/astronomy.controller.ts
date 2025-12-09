import { Request, Response } from 'express';
import { asyncHandler } from '../middlewares/errorHandler';
import { astronomyService } from '../services/astronomy.service';

export const getAstronomyToday = asyncHandler(async (req: Request, res: Response) => {
  const { lat, lon, date } = req.query;

  if (!lat || !lon) {
    return res.status(400).json({
      success: false,
      message: 'lat and lon are required query parameters'
    });
  }

  const latNum = Number(lat);
  const lonNum = Number(lon);

  if (Number.isNaN(latNum) || Number.isNaN(lonNum)) {
    return res.status(400).json({
      success: false,
      message: 'lat and lon must be valid numbers'
    });
  }

  const data = await astronomyService.fetchAndStore({
    lat: latNum,
    lon: lonNum,
    date: typeof date === 'string' ? date : undefined
  });

  return res.json({
    success: true,
    data
  });
});

export const getStoredAstronomy = asyncHandler(async (req: Request, res: Response) => {
  const { lat, lon, date } = req.query;

  if (!lat || !lon) {
    return res.status(400).json({
      success: false,
      message: 'lat and lon are required query parameters'
    });
  }

  const latNum = Number(lat);
  const lonNum = Number(lon);

  if (Number.isNaN(latNum) || Number.isNaN(lonNum)) {
    return res.status(400).json({
      success: false,
      message: 'lat and lon must be valid numbers'
    });
  }

  const data = await astronomyService.getStored({
    lat: latNum,
    lon: lonNum,
    date: typeof date === 'string' ? date : undefined
  });

  if (!data) {
    return res.status(404).json({
      success: false,
      message: 'No stored astronomy data for the specified parameters'
    });
  }

  return res.json({
    success: true,
    data
  });
});




