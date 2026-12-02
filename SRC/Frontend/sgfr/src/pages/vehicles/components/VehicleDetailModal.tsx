import React from 'react';
import { Descriptions, Tag } from 'antd';
import { DetailModal } from '../../../components/common';
import { formatDateTime } from '../../../utils';
import type { Vehicle } from '../../../interfaces';
import { VehicleStatusTag } from './VehicleStatusTag';

export interface VehicleDetailModalProps {
  vehicle: Vehicle | null;
  onClose: () => void;
}

export const VehicleDetailModal: React.FC<VehicleDetailModalProps> = ({ vehicle, onClose }) => {
  return (
    <DetailModal
      title={`Detalle de Vehículo - ${vehicle?.licensePlate || ''}`}
      open={Boolean(vehicle)}
      onClose={onClose}
    >
      {vehicle && (
        <Descriptions bordered column={1} size="small" style={{ marginTop: 16 }}>
          <Descriptions.Item label="Patente / Matrícula">
            <strong>{vehicle.licensePlate}</strong>
          </Descriptions.Item>
          <Descriptions.Item label="Tipo de Vehículo">
            <Tag color="blue">{vehicle.vehicleType}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Capacidad Máxima">
            {vehicle.capacity.toLocaleString()} kg
          </Descriptions.Item>
          <Descriptions.Item label="Estado Actual">
            <VehicleStatusTag status={vehicle.status} />
          </Descriptions.Item>
          {vehicle.createdAt && (
            <Descriptions.Item label="Fecha de Alta">
              {formatDateTime(vehicle.createdAt)}
            </Descriptions.Item>
          )}
          {vehicle.updatedAt && (
            <Descriptions.Item label="Última Modificación">
              {formatDateTime(vehicle.updatedAt)}
            </Descriptions.Item>
          )}
        </Descriptions>
      )}
    </DetailModal>
  );
};
