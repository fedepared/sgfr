import apiClient from './api.service';
import type {
  CreateVehicleMaintenanceDTO,
  PaginatedMaintenancesResponse,
  UpdateVehicleMaintenanceDTO,
  VehicleMaintenance,
} from '../interfaces';

export interface VehicleMaintenanceQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  vehicle?: string;
  vehicleMaintenanceType?: string;
  startDate?: string;
  endDate?: string;
}

export const vehicleMaintenanceService = {
  async getAll(params?: VehicleMaintenanceQueryParams): Promise<PaginatedMaintenancesResponse> {
    const response = await apiClient.get<PaginatedMaintenancesResponse>('/maintenances', {
      params,
    });
    return response.data;
  },

  async getById(id: string): Promise<VehicleMaintenance> {
    const response = await apiClient.get<{ status: string; data: VehicleMaintenance }>(
      `/maintenances/${id}`
    );
    return response.data.data;
  },

  async create(data: CreateVehicleMaintenanceDTO): Promise<VehicleMaintenance> {
    const response = await apiClient.post<{ status: string; data: VehicleMaintenance }>(
      '/maintenances',
      data
    );
    return response.data.data;
  },

  async update(id: string, data: UpdateVehicleMaintenanceDTO): Promise<VehicleMaintenance> {
    const response = await apiClient.put<{ status: string; data: VehicleMaintenance }>(
      `/maintenances/${id}`,
      data
    );
    return response.data.data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/maintenances/${id}`);
  },
};
