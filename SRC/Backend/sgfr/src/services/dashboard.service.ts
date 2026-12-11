import { DeliveryModel } from '../data/delivery';
import { VehicleModel } from '../data/vehicle';
import { VehicleMaintenanceModel } from '../data/vehicleMaintenance';
import { RoadMapModel } from '../data/roadMap';
import { DriverModel } from '../data/driver';
import { CustomerModel } from '../data/customer';

export class DashboardService {
  async getCoordinatorMetrics() {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const [
      deliveryStatusAgg,
      assignedDeliveryIds,
      vehicleStatusAgg,
      vehiclesInMaintenance,
      maintenanceAgg,
      todayRoadMaps,
      totalDrivers,
      totalCustomers,
    ] = await Promise.all([
      DeliveryModel.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      RoadMapModel.distinct('deliveries'),
      VehicleModel.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      VehicleModel.find({ status: 'En mantenimiento' })
        .select('licensePlate vehicleType capacity status updatedAt')
        .sort({ updatedAt: -1 })
        .lean(),
      VehicleMaintenanceModel.aggregate([
        {
          $group: {
            _id: null,
            totalAmount: { $sum: '$price' },
            totalRecords: { $sum: 1 },
          },
        },
      ]),
      RoadMapModel.find({
        date: { $gte: startOfToday, $lte: endOfToday },
      })
        .populate('vehicle', 'licensePlate vehicleType status')
        .populate('driver', 'name lastName idCard')
        .populate('deliveries', 'status timeRange')
        .sort({ createdAt: -1 })
        .lean(),
      DriverModel.countDocuments(),
      CustomerModel.countDocuments(),
    ]);

    const deliveryCounts: Record<string, number> = {};
    let totalDeliveries = 0;
    for (const item of deliveryStatusAgg) {
      if (item._id) {
        deliveryCounts[item._id] = item.count;
        totalDeliveries += item.count;
      }
    }

    const completedDeliveries = deliveryCounts['Entregado'] || 0;
    const failedDeliveries = deliveryCounts['Fallo en la entrega'] || 0;
    const inTransitDeliveries = deliveryCounts['En camino'] || 0;
    const createdDeliveries = deliveryCounts['Creado'] || 0;
    const preparingDeliveries = deliveryCounts['En Preparación'] || 0;
    const pendingDeliveries = createdDeliveries + preparingDeliveries;

    const unassignedDeliveries = await DeliveryModel.countDocuments({
      _id: { $nin: assignedDeliveryIds },
    });

    const completionRate =
      totalDeliveries > 0 ? Math.round((completedDeliveries / totalDeliveries) * 100) : 0;

    const vehicleCounts: Record<string, number> = {};
    let totalVehicles = 0;
    for (const item of vehicleStatusAgg) {
      if (item._id) {
        vehicleCounts[item._id] = item.count;
        totalVehicles += item.count;
      }
    }

    const availableVehicles = vehicleCounts['Disponible'] || 0;
    const inRouteVehicles = vehicleCounts['En ruta'] || 0;
    const inMaintenanceVehicles = vehicleCounts['En mantenimiento'] || 0;
    const outOfServiceVehicles = vehicleCounts['Fuera de servicio'] || 0;

    const availabilityRate =
      totalVehicles > 0 ? Math.round((availableVehicles / totalVehicles) * 100) : 0;
    const operationalRate =
      totalVehicles > 0
        ? Math.round(((availableVehicles + inRouteVehicles) / totalVehicles) * 100)
        : 0;

    const maintenanceSummary = maintenanceAgg[0] || { totalAmount: 0, totalRecords: 0 };

    return {
      deliveries: {
        total: totalDeliveries,
        completed: completedDeliveries,
        failed: failedDeliveries,
        inTransit: inTransitDeliveries,
        pending: pendingDeliveries,
        unassigned: unassignedDeliveries,
        completionRate,
      },
      fleet: {
        total: totalVehicles,
        available: availableVehicles,
        inRoute: inRouteVehicles,
        inMaintenance: inMaintenanceVehicles,
        outOfService: outOfServiceVehicles,
        availabilityRate,
        operationalRate,
        vehiclesInMaintenance,
      },
      operations: {
        totalDrivers,
        totalCustomers,
        todayRoadMapsCount: todayRoadMaps.length,
        todayRoadMaps,
        totalMaintenanceExpense: Number(maintenanceSummary.totalAmount) || 0,
        maintenanceRecordsCount: Number(maintenanceSummary.totalRecords) || 0,
      },
    };
  }
}

export const dashboardService = new DashboardService();
