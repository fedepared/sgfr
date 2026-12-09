import React from 'react';
import { Space, Tag, Typography } from 'antd';
import {
  CarOutlined,
  DownOutlined,
  InboxOutlined,
  RightOutlined,
  ScheduleOutlined,
  UserOutlined,
} from '@ant-design/icons';
import {
  formatDate,
  formatDriverName,
  formatVehicleLabel,
  isSameLocalDay,
} from '../../../utils';
import type { DeliveryRoadMapSummary } from '../../../interfaces';

const { Text } = Typography;

export interface DeliveryRoadMapGroupHeaderProps {
  roadMap: DeliveryRoadMapSummary | null;
  collapsed: boolean;
  deliveriesCount: number;
  deliveredCount: number;
  failedCount: number;
}

export const DeliveryRoadMapGroupHeader: React.FC<DeliveryRoadMapGroupHeaderProps> = ({
  roadMap,
  collapsed,
  deliveriesCount,
  deliveredCount,
  failedCount,
}) => {
  const ExpandIcon = collapsed ? RightOutlined : DownOutlined;

  if (!roadMap) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        <Space wrap size="small">
          <ExpandIcon style={{ fontSize: 12, color: '#595959' }} />
          <InboxOutlined style={{ color: '#8c8c8c', fontSize: 15 }} />
          <Text strong style={{ color: '#434343' }}>
            Sin Hoja de Ruta Asignada
          </Text>
        </Space>

        <Tag color="default" style={{ margin: 0 }}>
          {deliveriesCount} {deliveriesCount === 1 ? 'entrega sin asignar' : 'entregas sin asignar'}
        </Tag>
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 8,
      }}
    >
      <Space wrap size="small">
        <ExpandIcon style={{ fontSize: 12, color: '#1677ff' }} />
        <ScheduleOutlined style={{ color: '#1677ff', fontSize: 15 }} />
        <Text strong style={{ color: '#1d39c4' }}>
          Hoja de Ruta — {formatDate(roadMap.date)}
        </Text>
        {isSameLocalDay(roadMap.date) && <Tag color="blue">Hoy</Tag>}
        {roadMap.vehicle && (
          <Tag icon={<CarOutlined />} color="geekblue">
            {formatVehicleLabel(roadMap.vehicle)}
          </Tag>
        )}
        {roadMap.driver && (
          <Tag icon={<UserOutlined />} color="cyan">
            {formatDriverName(roadMap.driver)}
          </Tag>
        )}
      </Space>

      <Space size="small">
        <Tag
          color={deliveredCount === deliveriesCount ? 'success' : 'processing'}
          style={{ margin: 0 }}
        >
          {deliveredCount}/{deliveriesCount} entregadas
        </Tag>
        {failedCount > 0 && (
          <Tag color="error" style={{ margin: 0 }}>
            {failedCount} fallida(s)
          </Tag>
        )}
      </Space>
    </div>
  );
};
