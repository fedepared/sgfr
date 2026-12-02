import React from 'react';
import { Tag } from 'antd';
import type { VehicleStatus } from '../../../interfaces';

const VEHICLE_STATUS_COLORS: Record<VehicleStatus, string> = {
  Disponible: 'success',
  'En ruta': 'processing',
  'En mantenimiento': 'warning',
  'Fuera de servicio': 'error',
};

export interface VehicleStatusTagProps {
  status: VehicleStatus;
  compact?: boolean;
}

export const VehicleStatusTag: React.FC<VehicleStatusTagProps> = ({ status, compact = false }) => {
  const color = VEHICLE_STATUS_COLORS[status] || 'default';

  return (
    <Tag
      color={color}
      style={compact ? { margin: 0, padding: '0 4px', fontSize: 11 } : undefined}
    >
      {status}
    </Tag>
  );
};
