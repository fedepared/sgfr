import { PaginationQuery } from '../pagination';
import {
  VEHICLE_MAINTENANCE_TYPES,
  VehicleMaintenanceTypeEnum,
} from '../../data/vehicleMaintenance';

export { VEHICLE_MAINTENANCE_TYPES, VehicleMaintenanceTypeEnum };

export interface VehicleMaintenanceFilterQuery extends PaginationQuery {
  search?: string;
  vehicle?: string;
  vehicleMaintenanceType?: string;
  startDate?: string;
  endDate?: string;
}

export interface CreateVehicleMaintenanceDTO {
  vehicle: string;
  vehicleMaintenanceType: VehicleMaintenanceTypeEnum;
  price: number;
  date?: string | Date;
  description?: string;
  setVehicleInMaintenance?: boolean;
}

export interface UpdateVehicleMaintenanceDTO {
  vehicle?: string;
  vehicleMaintenanceType?: VehicleMaintenanceTypeEnum;
  price?: number;
  date?: string | Date;
  description?: string;
}
