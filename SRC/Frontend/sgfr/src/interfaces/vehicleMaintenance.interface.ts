import type { PaginatedResponse } from './api.interface';
import type { Vehicle } from './vehicle.interface';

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

export type VehicleMaintenanceType = (typeof VEHICLE_MAINTENANCE_TYPES)[number];

export interface VehicleMaintenance {
  _id: string;
  vehicle: Vehicle | string;
  vehicleMaintenanceType: VehicleMaintenanceType;
  price: number;
  date: string;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateVehicleMaintenanceDTO {
  vehicle: string;
  vehicleMaintenanceType: VehicleMaintenanceType;
  price: number;
  date?: string;
  description?: string;
  setVehicleInMaintenance?: boolean;
}

export interface UpdateVehicleMaintenanceDTO {
  vehicle?: string;
  vehicleMaintenanceType?: VehicleMaintenanceType;
  price?: number;
  date?: string;
  description?: string;
}

export interface PaginatedMaintenancesResponse extends PaginatedResponse<VehicleMaintenance> {
  summary?: {
    totalAmount: number;
  };
}
