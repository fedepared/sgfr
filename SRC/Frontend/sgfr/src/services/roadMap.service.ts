import apiClient from './api.service';
import type {
  CreateRoadMapDTO,
  PaginatedResponse,
  RoadMap,
  UpdateRoadMapDTO,
} from '../interfaces';

export interface RoadMapQueryParams {
  page?: number;
  limit?: number;
  vehicle?: string;
  driver?: string;
  startDate?: string;
  endDate?: string;
}

export const roadMapService = {
  async getAll(params?: RoadMapQueryParams): Promise<PaginatedResponse<RoadMap>> {
    const response = await apiClient.get<PaginatedResponse<RoadMap>>('/roadmaps', { params });
    return response.data;
  },

  async getById(id: string): Promise<RoadMap> {
    const response = await apiClient.get<{ status: string; data: RoadMap }>(`/roadmaps/${id}`);
    return response.data.data;
  },

  async getToday(): Promise<RoadMap> {
    const response = await apiClient.get<{ status: string; data: RoadMap }>('/roadmaps/today');
    return response.data.data;
  },

  async create(data: CreateRoadMapDTO): Promise<RoadMap> {
    const response = await apiClient.post<{ status: string; data: RoadMap }>('/roadmaps', data);
    return response.data.data;
  },

  async update(id: string, data: UpdateRoadMapDTO): Promise<RoadMap> {
    const response = await apiClient.put<{ status: string; data: RoadMap }>(`/roadmaps/${id}`, data);
    return response.data.data;
  },

  async addDelivery(roadMapId: string, deliveryId: string): Promise<RoadMap> {
    const response = await apiClient.post<{ status: string; data: RoadMap }>(
      `/roadmaps/${roadMapId}/deliveries`,
      { deliveryId }
    );
    return response.data.data;
  },

  async removeDelivery(roadMapId: string, deliveryId: string): Promise<RoadMap> {
    const response = await apiClient.delete<{ status: string; data: RoadMap }>(
      `/roadmaps/${roadMapId}/deliveries/${deliveryId}`
    );
    return response.data.data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/roadmaps/${id}`);
  },
};
