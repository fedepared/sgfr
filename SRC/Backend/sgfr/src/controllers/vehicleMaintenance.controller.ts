import { Request, Response, NextFunction } from 'express';
import { vehicleMaintenanceService } from '../services/vehicleMaintenance.service';

const getParamId = (param: string | string[]): string => {
  return Array.isArray(param) ? param[0] : param;
};

export class VehicleMaintenanceController {
  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await vehicleMaintenanceService.getAll(req.query as any);
      res.status(200).json({
        status: 'success',
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = getParamId(req.params.id);
      const maintenance = await vehicleMaintenanceService.getById(id);
      res.status(200).json({
        status: 'success',
        data: maintenance,
      });
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const maintenance = await vehicleMaintenanceService.create(req.body);
      res.status(201).json({
        status: 'success',
        message: 'Mantenimiento o gasto registrado exitosamente.',
        data: maintenance,
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = getParamId(req.params.id);
      const maintenance = await vehicleMaintenanceService.update(id, req.body);
      res.status(200).json({
        status: 'success',
        message: 'Mantenimiento o gasto actualizado exitosamente.',
        data: maintenance,
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = getParamId(req.params.id);
      const result = await vehicleMaintenanceService.delete(id);
      res.status(200).json({
        status: 'success',
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const vehicleMaintenanceController = new VehicleMaintenanceController();
