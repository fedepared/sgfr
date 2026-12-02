import React from 'react';
import { Tag } from 'antd';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  CompassOutlined,
  SyncOutlined,
} from '@ant-design/icons';
import type { DeliveryStatus } from '../../../interfaces';

export interface DeliveryStatusTagProps {
  status: DeliveryStatus;
}

export const DeliveryStatusTag: React.FC<DeliveryStatusTagProps> = ({ status }) => {
  switch (status) {
    case 'Creado':
      return <Tag color="default">Creado</Tag>;
    case 'En Preparación':
      return (
        <Tag color="blue" icon={<SyncOutlined spin />}>
          En Preparación
        </Tag>
      );
    case 'En camino':
      return (
        <Tag color="processing" icon={<CompassOutlined />}>
          En camino
        </Tag>
      );
    case 'Entregado':
      return (
        <Tag color="success" icon={<CheckCircleOutlined />}>
          Entregado
        </Tag>
      );
    case 'Fallo en la entrega':
      return (
        <Tag color="error" icon={<CloseCircleOutlined />}>
          Fallo en la entrega
        </Tag>
      );
    default:
      return <Tag>{status}</Tag>;
  }
};
