import type { Delivery } from './delivery.interface';
import type { Driver } from './driver.interface';
import type { Vehicle } from './vehicle.interface';

export interface DashboardDeliveriesMetrics {
  total: number;
  completed: number;
  failed: number;
  inTransit: number;
  pending: number;
  unassigned: number;
  completionRate: number;
}

export interface DashboardFleetMetrics {
  total: number;
  available: number;
  inRoute: number;
  inMaintenance: number;
  outOfService: number;
  availabilityRate: number;
  operationalRate: number;
  vehiclesInMaintenance: Vehicle[];
}

export interface DashboardTodayRoadMap {
  _id: string;
  date: string;
  vehicle?: Vehicle | string;
  driver?: Driver | string;
  deliveries: Array<Pick<Delivery, '_id' | 'status' | 'timeRange'>>;
}

export interface DashboardOperationsMetrics {
  totalDrivers: number;
  totalCustomers: number;
  todayRoadMapsCount: number;
  todayRoadMaps: DashboardTodayRoadMap[];
  totalMaintenanceExpense: number;
  maintenanceRecordsCount: number;
}

export interface DashboardMetrics {
  deliveries: DashboardDeliveriesMetrics;
  fleet: DashboardFleetMetrics;
  operations: DashboardOperationsMetrics;
}

export interface DashboardMetricsResponse {
  status: string;
  data: DashboardMetrics;
}
