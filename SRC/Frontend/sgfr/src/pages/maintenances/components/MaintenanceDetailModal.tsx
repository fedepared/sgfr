import React from 'react';
import { Descriptions, Space, Tag } from 'antd';
import { DetailModal } from '../../../components/common';
import { formatCurrency, formatDate, formatDateTime } from '../../../utils';
import type { VehicleMaintenance } from '../../../interfaces';
import { VehicleStatusTag } from '../../vehicles/components/VehicleStatusTag';
import { MaintenanceTypeTag } from './MaintenanceTypeTag';

export interface MaintenanceDetailModalProps {
  maintenance: VehicleMaintenance | null;
  onClose: () => void;
}

export const MaintenanceDetailModal: React.FC<MaintenanceDetailModalProps> = ({
  maintenance,
  onClose,
}) => {
  const vehicleObj =
    maintenance && typeof maintenance.vehicle !== 'string' ? maintenance.vehicle : null;

  return (
    <DetailModal
      title="Detalle de Mantenimiento / Gasto"
      open={Boolean(maintenance)}
      onClose={onClose}
      width={580}
    >
      {maintenance && (
        <Descriptions bordered column={1} size="small" style={{ marginTop: 16 }}>
          <Descriptions.Item label="Vehículo">
            {vehicleObj ? (
              <Space wrap>
                <strong>{vehicleObj.licensePlate}</strong>
                <Tag color="blue">{vehicleObj.vehicleType}</Tag>
                <VehicleStatusTag status={vehicleObj.status} compact />
              </Space>
            ) : (
              String(maintenance.vehicle)
            )}
          </Descriptions.Item>
          <Descriptions.Item label="Categoría">
            <MaintenanceTypeTag type={maintenance.vehicleMaintenanceType} />
          </Descriptions.Item>
          <Descriptions.Item label="Fecha">{formatDate(maintenance.date)}</Descriptions.Item>
          <Descriptions.Item label="Monto / Costo">
            <strong style={{ color: '#cf1322' }}>{formatCurrency(maintenance.price)}</strong>
          </Descriptions.Item>
          <Descriptions.Item label="Detalle / Observaciones">
            {maintenance.description?.trim() ? maintenance.description : 'Sin descripción adicional'}
          </Descriptions.Item>
          {maintenance.createdAt && (
            <Descriptions.Item label="Registrado el">
              {formatDateTime(maintenance.createdAt)}
            </Descriptions.Item>
          )}
          {maintenance.updatedAt && (
            <Descriptions.Item label="Última Modificación">
              {formatDateTime(maintenance.updatedAt)}
            </Descriptions.Item>
          )}
        </Descriptions>
      )}
    </DetailModal>
  );
};
