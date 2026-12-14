import React from 'react';
import { Tag } from 'antd';
import {
  BuildOutlined,
  FireOutlined,
  SettingOutlined,
  ToolOutlined,
} from '@ant-design/icons';
import type { VehicleMaintenanceType } from '../../../interfaces';

export interface MaintenanceTypeTagProps {
  type: VehicleMaintenanceType;
}

const TYPE_STYLE_MAP: Record<
  VehicleMaintenanceType,
  { color: string; icon: React.ReactNode }
> = {
  Combustible: { color: 'orange', icon: <FireOutlined /> },
  Service: { color: 'gold', icon: <SettingOutlined /> },
  Reparaciones: { color: 'volcano', icon: <ToolOutlined /> },
  'Aceite y filtro': { color: 'lime', icon: <SettingOutlined /> },
  Correa: { color: 'warning', icon: <BuildOutlined /> },
  Gomeria: { color: 'default', icon: <ToolOutlined /> },
  'Alineación y Balanceo': { color: 'gold', icon: <SettingOutlined /> },
  Otros: { color: 'default', icon: <ToolOutlined /> },
};

export const MaintenanceTypeTag: React.FC<MaintenanceTypeTagProps> = ({ type }) => {
  const config = TYPE_STYLE_MAP[type] || TYPE_STYLE_MAP.Otros;
  return (
    <Tag color={config.color} icon={config.icon}>
      {type}
    </Tag>
  );
};
