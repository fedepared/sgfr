import mongoose from 'mongoose';
import { DeliveryModel, Delivery } from '../data/delivery';
import { CustomerModel } from '../data/customer';
import { RoadMapModel } from '../data/roadMap';
import { VehicleModel } from '../data/vehicle';
import { DriverModel } from '../data/driver';
import { AppError } from '../utils/AppError';
import { getPaginationParams, PaginatedResponse } from '../utils/pagination';
import {
  CreateDeliveryDTO,
  UpdateDeliveryDTO,
  DeliveryFilterQuery,
  UpdateDeliveryStatusDTO,
  AddDeliveryAnnotationDTO,
  DELIVERY_STATUSES,
  TIME_RANGES,
  DeliveryStatusEnum,
  TimeRangeEnum,
} from '../utils/DTOs/Delivery';

const isDeliveryStatus = (status: string): status is DeliveryStatusEnum => {
  return DELIVERY_STATUSES.includes(status as DeliveryStatusEnum);
};

const isTimeRange = (range: string): range is TimeRangeEnum => {
  return TIME_RANGES.includes(range as TimeRangeEnum);
};

export class DeliveryService {
  private async attachRoadMapToDelivery(deliveryDoc: any) {
    if (!deliveryDoc) return deliveryDoc;
    const roadMap = await RoadMapModel.findOne({ deliveries: deliveryDoc._id })
      .sort({ date: -1, createdAt: -1 })
      .select('date vehicle driver')
      .populate('vehicle')
      .populate('driver')
      .lean();

    const plain = typeof deliveryDoc.toObject === 'function' ? deliveryDoc.toObject() : deliveryDoc;
    return {
      ...plain,
      roadMap: roadMap || null,
    };
  }

  async getAll(query: DeliveryFilterQuery): Promise<PaginatedResponse<any>> {
    const { page, limit, skip } = getPaginationParams(query);
    const filter: Record<string, any> = {};

    if (query.search && query.search.trim()) {
      const searchTerm = query.search.trim();
      filter.$or = [
        { address: { $regex: searchTerm, $options: 'i' } },
        { 'annotations.detail': { $regex: searchTerm, $options: 'i' } },
      ];
    }

    if (query.status && query.status.trim()) {
      if (isDeliveryStatus(query.status.trim())) {
        filter.status = query.status.trim();
      }
    }

    if (query.customer && mongoose.isValidObjectId(query.customer)) {
      filter.customer = new mongoose.Types.ObjectId(query.customer);
    }

    if (query.timeRange && isTimeRange(query.timeRange)) {
      filter.timeRange = query.timeRange;
    }

    if (query.roadMap && query.roadMap.trim()) {
      const rmParam = query.roadMap.trim();
      if (rmParam === 'unassigned') {
        const assignedDeliveryIds = await RoadMapModel.distinct('deliveries');
        filter._id = { $nin: assignedDeliveryIds };
      } else if (mongoose.isValidObjectId(rmParam)) {
        const rmDoc = await RoadMapModel.findById(rmParam).select('deliveries').lean();
        filter._id = { $in: rmDoc?.deliveries || [] };
      }
    }

    const roadMapsCollection = RoadMapModel.collection.name;
    const customersCollection = CustomerModel.collection.name;
    const vehiclesCollection = VehicleModel.collection.name;
    const driversCollection = DriverModel.collection.name;

    const [totalItems, deliveries] = await Promise.all([
      DeliveryModel.countDocuments(filter),
      DeliveryModel.aggregate([
        { $match: filter },
        {
          $lookup: {
            from: roadMapsCollection,
            let: { deliveryId: '$_id' },
            pipeline: [
              {
                $match: {
                  $expr: { $in: ['$$deliveryId', { $ifNull: ['$deliveries', []] }] },
                },
              },
              { $sort: { date: -1, createdAt: -1 } },
              { $limit: 1 },
              { $project: { _id: 1, date: 1, vehicle: 1, driver: 1 } },
            ],
            as: 'matchedRoadMaps',
          },
        },
        {
          $addFields: {
            roadMapRaw: { $arrayElemAt: ['$matchedRoadMaps', 0] },
            hasRoadMap: {
              $cond: [{ $gt: [{ $size: '$matchedRoadMaps' }, 0] }, 1, 0],
            },
          },
        },
        // Ordenamos agrupando primero las entregas con hoja de ruta (por fecha e ID de hoja de ruta)
        // y luego las entregas sin hoja de ruta asignada
        {
          $sort: {
            hasRoadMap: -1,
            'roadMapRaw.date': -1,
            'roadMapRaw._id': -1,
            createdAt: -1,
          },
        },
        { $skip: skip },
        { $limit: limit },
        {
          $lookup: {
            from: customersCollection,
            localField: 'customer',
            foreignField: '_id',
            as: 'customerDoc',
          },
        },
        {
          $lookup: {
            from: vehiclesCollection,
            localField: 'roadMapRaw.vehicle',
            foreignField: '_id',
            as: 'roadMapVehicleDoc',
          },
        },
        {
          $lookup: {
            from: driversCollection,
            localField: 'roadMapRaw.driver',
            foreignField: '_id',
            as: 'roadMapDriverDoc',
          },
        },
        {
          $addFields: {
            customer: {
              $ifNull: [{ $arrayElemAt: ['$customerDoc', 0] }, '$customer'],
            },
            roadMap: {
              $cond: [
                { $eq: ['$hasRoadMap', 1] },
                {
                  _id: '$roadMapRaw._id',
                  date: '$roadMapRaw.date',
                  vehicle: {
                    $ifNull: [
                      { $arrayElemAt: ['$roadMapVehicleDoc', 0] },
                      '$roadMapRaw.vehicle',
                    ],
                  },
                  driver: {
                    $ifNull: [
                      { $arrayElemAt: ['$roadMapDriverDoc', 0] },
                      '$roadMapRaw.driver',
                    ],
                  },
                },
                null,
              ],
            },
          },
        },
        {
          $project: {
            matchedRoadMaps: 0,
            roadMapRaw: 0,
            hasRoadMap: 0,
            customerDoc: 0,
            roadMapVehicleDoc: 0,
            roadMapDriverDoc: 0,
          },
        },
      ]),
    ]);

    const totalPages = Math.ceil(totalItems / limit);

    return {
      data: deliveries,
      pagination: {
        totalItems,
        totalPages,
        currentPage: page,
        limit,
      },
    };
  }

  async getById(id: string) {
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError('Identificador de entrega inválido.', 400);
    }

    const delivery = await DeliveryModel.findById(id).populate('customer');
    if (!delivery) {
      throw new AppError('Entrega no encontrada.', 404);
    }

    return await this.attachRoadMapToDelivery(delivery);
  }

  async create(data: CreateDeliveryDTO) {
    const { customer, address, timeRange, distance, status, annotations } = data;

    if (!customer || !mongoose.isValidObjectId(customer)) {
      throw new AppError('Identificador de cliente inválido.', 400);
    }

    const customerExists = await CustomerModel.findById(customer);
    if (!customerExists) {
      throw new AppError('El cliente especificado no existe.', 404);
    }

    if (!address || !address.trim()) {
      throw new AppError('La dirección de entrega es obligatoria.', 400);
    }

    if (!timeRange || !isTimeRange(timeRange)) {
      throw new AppError(
        `Franja horaria inválida. Valores aceptados: ${TIME_RANGES.join(', ')}`,
        400
      );
    }

    if (distance === undefined || isNaN(Number(distance)) || Number(distance) < 0) {
      throw new AppError('La distancia estimada debe ser un número mayor o igual a 0.', 400);
    }

    const initialStatus: DeliveryStatusEnum = status && isDeliveryStatus(status) ? status : 'Creado';

    const cleanAnnotations = (annotations || []).map((ann) => ({
      detail: ann.detail.trim(),
      status: ann.status && isDeliveryStatus(ann.status) ? ann.status : initialStatus,
    }));

    const newDelivery = await DeliveryModel.create({
      customer,
      address: address.trim(),
      timeRange,
      status: initialStatus,
      distance: Number(distance),
      annotations: cleanAnnotations,
    });

    return await DeliveryModel.findById(newDelivery._id).populate('customer');
  }

  async update(id: string, data: UpdateDeliveryDTO) {
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError('Identificador de entrega inválido.', 400);
    }

    const delivery = await DeliveryModel.findById(id);
    if (!delivery) {
      throw new AppError('Entrega no encontrada.', 404);
    }

    const updateFields: Record<string, any> = {};

    if (data.customer !== undefined) {
      if (!mongoose.isValidObjectId(data.customer)) {
        throw new AppError('Identificador de cliente inválido.', 400);
      }
      const customerExists = await CustomerModel.findById(data.customer);
      if (!customerExists) throw new AppError('El cliente no existe.', 404);
      updateFields.customer = data.customer;
    }

    if (data.address !== undefined) {
      if (!data.address.trim()) throw new AppError('La dirección no puede estar vacía.', 400);
      updateFields.address = data.address.trim();
    }

    if (data.timeRange !== undefined) {
      if (!isTimeRange(data.timeRange)) {
        throw new AppError(
          `Franja horaria inválida. Valores aceptados: ${TIME_RANGES.join(', ')}`,
          400
        );
      }
      updateFields.timeRange = data.timeRange;
    }

    if (data.status !== undefined) {
      if (!isDeliveryStatus(data.status)) {
        throw new AppError(
          `Estado inválido. Valores aceptados: ${DELIVERY_STATUSES.join(', ')}`,
          400
        );
      }
      updateFields.status = data.status;
    }

    if (data.distance !== undefined) {
      if (isNaN(Number(data.distance)) || Number(data.distance) < 0) {
        throw new AppError('La distancia debe ser mayor o igual a 0.', 400);
      }
      updateFields.distance = Number(data.distance);
    }

    const updated = await DeliveryModel.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { new: true }
    ).populate('customer');

    return updated;
  }

  async updateStatus(id: string, data: UpdateDeliveryStatusDTO) {
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError('Identificador de entrega inválido.', 400);
    }

    if (!data.status || !isDeliveryStatus(data.status)) {
      throw new AppError(
        `Estado inválido. Valores aceptados: ${DELIVERY_STATUSES.join(', ')}`,
        400
      );
    }

    const delivery = await DeliveryModel.findById(id);
    if (!delivery) {
      throw new AppError('Entrega no encontrada.', 404);
    }

    delivery.status = data.status;

    if (data.observation && data.observation.trim()) {
      delivery.annotations.push({
        detail: data.observation.trim(),
        status: data.status,
      } as any);
    }

    await delivery.save();
    const populated = await DeliveryModel.findById(id).populate('customer');
    return await this.attachRoadMapToDelivery(populated);
  }

  async addAnnotation(id: string, data: AddDeliveryAnnotationDTO) {
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError('Identificador de entrega inválido.', 400);
    }

    if (!data.detail || !data.detail.trim()) {
      throw new AppError('El detalle de la observación es obligatorio.', 400);
    }

    const delivery = await DeliveryModel.findById(id);
    if (!delivery) {
      throw new AppError('Entrega no encontrada.', 404);
    }

    const annotationStatus = data.status && isDeliveryStatus(data.status) ? data.status : delivery.status;

    delivery.annotations.push({
      detail: data.detail.trim(),
      status: annotationStatus,
    } as any);

    await delivery.save();
    const populated = await DeliveryModel.findById(id).populate('customer');
    return await this.attachRoadMapToDelivery(populated);
  }

  async delete(id: string) {
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError('Identificador de entrega inválido.', 400);
    }

    const delivery = await DeliveryModel.findByIdAndDelete(id);
    if (!delivery) {
      throw new AppError('Entrega no encontrada.', 404);
    }

    await RoadMapModel.updateMany(
      { deliveries: delivery._id },
      { $pull: { deliveries: delivery._id } }
    );

    return {
      message: 'Entrega eliminada con éxito.',
      id,
    };
  }
}

export const deliveryService = new DeliveryService();
