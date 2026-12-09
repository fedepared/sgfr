import mongoose from 'mongoose';
import {
  VehicleMaintenanceModel,
  VEHICLE_MAINTENANCE_TYPES,
  VehicleMaintenanceTypeEnum,
} from '../data/vehicleMaintenance';
import { VehicleModel } from '../data/vehicle';
import { AppError } from '../utils/AppError';
import { getPaginationParams, PaginatedResponse } from '../utils/pagination';
import {
  CreateVehicleMaintenanceDTO,
  UpdateVehicleMaintenanceDTO,
  VehicleMaintenanceFilterQuery,
} from '../utils/DTOs/VehicleMaintenance';

const isMaintenanceType = (value: string): value is VehicleMaintenanceTypeEnum => {
  return VEHICLE_MAINTENANCE_TYPES.includes(value as VehicleMaintenanceTypeEnum);
};

const parseLocalDateBoundary = (value: string, endOfDay: boolean): Date | null => {
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1]);
    const month = Number(dateOnlyMatch[2]) - 1;
    const day = Number(dateOnlyMatch[3]);
    return endOfDay
      ? new Date(year, month, day, 23, 59, 59, 999)
      : new Date(year, month, day, 0, 0, 0, 0);
  }

  const parsed = new Date(value);
  if (isNaN(parsed.getTime())) return null;
  if (endOfDay) {
    parsed.setHours(23, 59, 59, 999);
  } else {
    parsed.setHours(0, 0, 0, 0);
  }
  return parsed;
};

export interface PaginatedMaintenancesResponse extends PaginatedResponse<any> {
  summary: {
    totalAmount: number;
  };
}

export class VehicleMaintenanceService {
  async getAll(query: VehicleMaintenanceFilterQuery): Promise<PaginatedMaintenancesResponse> {
    const { page, limit, skip } = getPaginationParams(query);
    const filter: Record<string, any> = {};

    if (query.vehicle && query.vehicle.trim()) {
      if (!mongoose.isValidObjectId(query.vehicle.trim())) {
        return {
          data: [],
          pagination: { totalItems: 0, totalPages: 0, currentPage: page, limit },
          summary: { totalAmount: 0 },
        };
      }
      filter.vehicle = new mongoose.Types.ObjectId(query.vehicle.trim());
    }

    if (query.vehicleMaintenanceType && query.vehicleMaintenanceType.trim()) {
      const requestedType = query.vehicleMaintenanceType.trim();
      const matchedType = VEHICLE_MAINTENANCE_TYPES.find(
        (t) => t.toLowerCase() === requestedType.toLowerCase()
      );
      if (!matchedType) {
        return {
          data: [],
          pagination: { totalItems: 0, totalPages: 0, currentPage: page, limit },
          summary: { totalAmount: 0 },
        };
      }
      filter.vehicleMaintenanceType = matchedType;
    }

    if (query.startDate || query.endDate) {
      filter.date = {};
      if (query.startDate) {
        const start = parseLocalDateBoundary(query.startDate, false);
        if (start) filter.date.$gte = start;
      }
      if (query.endDate) {
        const end = parseLocalDateBoundary(query.endDate, true);
        if (end) filter.date.$lte = end;
      }
      if (Object.keys(filter.date).length === 0) {
        delete filter.date;
      }
    }

    if (query.search && query.search.trim()) {
      const searchTerm = query.search.trim();
      const matchingVehicles = await VehicleModel.find({
        licensePlate: { $regex: searchTerm, $options: 'i' },
      }).select('_id');

      const matchingVehicleIds = matchingVehicles.map((v) => v._id);

      const orConditions: Record<string, any>[] = [
        { description: { $regex: searchTerm, $options: 'i' } },
        { vehicleMaintenanceType: { $regex: searchTerm, $options: 'i' } },
      ];

      if (matchingVehicleIds.length > 0) {
        orConditions.push({ vehicle: { $in: matchingVehicleIds } });
      }

      filter.$or = orConditions;
    }

    const [totalItems, maintenances, aggregation] = await Promise.all([
      VehicleMaintenanceModel.countDocuments(filter),
      VehicleMaintenanceModel.find(filter)
        .populate('vehicle')
        .sort({ date: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit),
      VehicleMaintenanceModel.aggregate([
        { $match: filter },
        { $group: { _id: null, totalAmount: { $sum: '$price' } } },
      ]),
    ]);

    const totalPages = Math.ceil(totalItems / limit);
    const totalAmount = aggregation.length > 0 ? Number(aggregation[0].totalAmount) || 0 : 0;

    return {
      data: maintenances,
      pagination: {
        totalItems,
        totalPages,
        currentPage: page,
        limit,
      },
      summary: {
        totalAmount,
      },
    };
  }

  async getById(id: string) {
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError('Identificador de mantenimiento inválido.', 400);
    }

    const maintenance = await VehicleMaintenanceModel.findById(id).populate('vehicle');
    if (!maintenance) {
      throw new AppError('Registro de mantenimiento o gasto no encontrado.', 404);
    }

    return maintenance;
  }

  async create(data: CreateVehicleMaintenanceDTO) {
    const {
      vehicle,
      vehicleMaintenanceType,
      price,
      date,
      description,
      setVehicleInMaintenance,
    } = data;

    if (!vehicle || !mongoose.isValidObjectId(vehicle)) {
      throw new AppError('Identificador de vehículo inválido.', 400);
    }

    const vehicleDoc = await VehicleModel.findById(vehicle);
    if (!vehicleDoc) {
      throw new AppError('El vehículo especificado no existe.', 404);
    }

    if (!vehicleMaintenanceType || !isMaintenanceType(vehicleMaintenanceType)) {
      throw new AppError(
        `Tipo de mantenimiento/gasto inválido. Valores aceptados: ${VEHICLE_MAINTENANCE_TYPES.join(', ')}`,
        400
      );
    }

    if (price === undefined || price === null || isNaN(Number(price)) || Number(price) < 0) {
      throw new AppError('El monto/costo debe ser un número mayor o igual a 0.', 400);
    }

    let parsedDate = new Date();
    if (date !== undefined && date !== null && String(date).trim() !== '') {
      parsedDate = new Date(date);
      if (isNaN(parsedDate.getTime())) {
        throw new AppError('La fecha ingresada no es válida.', 400);
      }
    }

    const created = await VehicleMaintenanceModel.create({
      vehicle,
      vehicleMaintenanceType,
      price: Number(price),
      date: parsedDate,
      description: description ? description.trim() : '',
    });

    if (setVehicleInMaintenance) {
      vehicleDoc.status = 'En mantenimiento';
      await vehicleDoc.save();
    }

    return await VehicleMaintenanceModel.findById(created._id).populate('vehicle');
  }

  async update(id: string, data: UpdateVehicleMaintenanceDTO) {
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError('Identificador de mantenimiento inválido.', 400);
    }

    const existing = await VehicleMaintenanceModel.findById(id);
    if (!existing) {
      throw new AppError('Registro de mantenimiento o gasto no encontrado.', 404);
    }

    const updateFields: Record<string, any> = {};

    if (data.vehicle !== undefined) {
      if (!mongoose.isValidObjectId(data.vehicle)) {
        throw new AppError('Identificador de vehículo inválido.', 400);
      }
      const vehicleExists = await VehicleModel.findById(data.vehicle);
      if (!vehicleExists) {
        throw new AppError('El vehículo especificado no existe.', 404);
      }
      updateFields.vehicle = data.vehicle;
    }

    if (data.vehicleMaintenanceType !== undefined) {
      if (!isMaintenanceType(data.vehicleMaintenanceType)) {
        throw new AppError(
          `Tipo de mantenimiento/gasto inválido. Valores aceptados: ${VEHICLE_MAINTENANCE_TYPES.join(', ')}`,
          400
        );
      }
      updateFields.vehicleMaintenanceType = data.vehicleMaintenanceType;
    }

    if (data.price !== undefined) {
      if (isNaN(Number(data.price)) || Number(data.price) < 0) {
        throw new AppError('El monto/costo debe ser un número mayor o igual a 0.', 400);
      }
      updateFields.price = Number(data.price);
    }

    if (data.date !== undefined) {
      const parsedDate = new Date(data.date);
      if (isNaN(parsedDate.getTime())) {
        throw new AppError('La fecha ingresada no es válida.', 400);
      }
      updateFields.date = parsedDate;
    }

    if (data.description !== undefined) {
      updateFields.description = data.description.trim();
    }

    return await VehicleMaintenanceModel.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { new: true }
    ).populate('vehicle');
  }

  async delete(id: string) {
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError('Identificador de mantenimiento inválido.', 400);
    }

    const deleted = await VehicleMaintenanceModel.findByIdAndDelete(id);
    if (!deleted) {
      throw new AppError('Registro de mantenimiento o gasto no encontrado.', 404);
    }

    return {
      message: 'Registro de mantenimiento o gasto eliminado con éxito.',
      id,
    };
  }
}

export const vehicleMaintenanceService = new VehicleMaintenanceService();
