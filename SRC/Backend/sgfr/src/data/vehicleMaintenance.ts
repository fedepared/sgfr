import { Schema, model, InferSchemaType } from 'mongoose';

export const VEHICLE_MAINTENANCE_TYPES = [
  'Combustible',
  'Service',
  'Reparaciones',
  'Aceite y filtro',
  'Correa',
  'Gomeria',
  'Alineación y Balanceo',
  'Otros',
] as const;

export type VehicleMaintenanceTypeEnum = (typeof VEHICLE_MAINTENANCE_TYPES)[number];

const vehicleMaintenanceSchema = new Schema(
  {
    vehicleMaintenanceType: {
      type: String,
      enum: VEHICLE_MAINTENANCE_TYPES,
      required: true,
    },
    vehicle: { type: Schema.Types.ObjectId, ref: 'Vehicle', required: true },
    price: { type: Number, required: true, min: 0 },
    date: { type: Date, default: Date.now, required: true },
    description: { type: String, default: '' },
  },
  { timestamps: true }
);

export type VehicleMaintenance = InferSchemaType<typeof vehicleMaintenanceSchema>;
export const VehicleMaintenanceModel = model<VehicleMaintenance>(
  'VehicleMaintenance',
  vehicleMaintenanceSchema
);
