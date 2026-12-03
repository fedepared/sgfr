import type { Delivery } from './delivery.interface';
import type { Driver } from './driver.interface';
import type { Vehicle } from './vehicle.interface';

export interface RoadMap {
  _id: string;
  date: string;
  vehicle: Vehicle | string;
  driver: Driver | string;
  deliveries: Array<Delivery | string>;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateRoadMapDTO {
  date: string;
  vehicle: string;
  driver: string;
  deliveries?: string[];
}

export interface UpdateRoadMapDTO {
  date?: string;
  vehicle?: string;
  driver?: string;
  deliveries?: string[];
}
