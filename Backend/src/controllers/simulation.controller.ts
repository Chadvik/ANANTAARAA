import { Request, Response } from 'express';
import { SimulationService } from '../services/simulation.service';
import { asyncHandler } from '../middlewares/errorHandler';

export class SimulationController {
  private simulationService: SimulationService;

  constructor() {
    this.simulationService = new SimulationService();
  }

  calculate = asyncHandler(async (req: Request, res: Response) => {
    const { yantra_id } = req.params;
    const { latitude, longitude, time_offset_min } = req.body;
    const result = await this.simulationService.calculate(
      yantra_id,
      latitude,
      longitude,
      time_offset_min
    );
    res.json({ success: true, data: result });
  });

  compare = asyncHandler(async (req: Request, res: Response) => {
    const { yantra_ids, locations } = req.body;
    const result = await this.simulationService.compare(yantra_ids, locations);
    res.json({ success: true, data: { comparison_data: result } });
  });
}

