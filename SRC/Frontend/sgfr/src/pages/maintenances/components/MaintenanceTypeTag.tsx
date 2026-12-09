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
  Combustible: { color: 'gold', icon: <FireOutlined /> },
  Service: { color: 'blue', icon: <SettingOutlined /> },
  Reparaciones: { color: 'volcano', icon: <ToolOutlined /> },
  'Aceite y filtro': { color: 'cyan', icon: <SettingOutlined /> },
  Correa: { color: 'purple', icon: <BuildOutlined /> },
  Gomeria: { color: 'geekblue', icon: <ToolOutlined /> },
  'Alineación y Balanceo': { color: 'processing', icon: <SettingOutlined /> },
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
