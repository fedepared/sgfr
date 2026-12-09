import React from 'react';
import { Button, Card, Descriptions, Empty, List, Skeleton, Space, Tag, Typography } from 'antd';
import { ArrowRightOutlined, PlusOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { DetailModal } from '../../../components/common';
import { env } from '../../../configs/env.config';
import { ROLES } from '../../../constants/roles.constant';
import { ROUTES } from '../../../constants/routes.constant';
import { useAuth, useFetch } from '../../../hooks';
import { formatCurrency, formatDate, formatDateTime } from '../../../utils';
import type { PaginatedMaintenancesResponse, Vehicle } from '../../../interfaces';
import { MaintenanceTypeTag } from '../../maintenances/components/MaintenanceTypeTag';
import { VehicleStatusTag } from './VehicleStatusTag';

const { Text } = Typography;

export interface VehicleDetailModalProps {
  vehicle: Vehicle | null;
  onClose: () => void;
}

export const VehicleDetailModal: React.FC<VehicleDetailModalProps> = ({ vehicle, onClose }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isCoordinator = user?.role === ROLES.COORDINATOR;

  const { data: maintenancesData, loading: loadingMaintenances } =
    useFetch<PaginatedMaintenancesResponse>(
      vehicle ? `${env.API_BASE_URL}/maintenances?vehicle=${vehicle._id}&limit=5` : ''
    );

  const maintenances = vehicle ? (maintenancesData?.data ?? []) : [];
  const totalSpent = vehicle ? (maintenancesData?.summary?.totalAmount ?? 0) : 0;
  const totalCount = vehicle ? (maintenancesData?.pagination?.totalItems ?? 0) : 0;

  const handleGoToVehicleMaintenances = (openCreate = false) => {
    if (!vehicle) return;
    onClose();
    const query = openCreate
      ? `?vehicle=${vehicle._id}&new=1`
      : `?vehicle=${vehicle._id}`;
    navigate(`${ROUTES.MAINTENANCES}${query}`);
  };

  return (
    <DetailModal
      title={`Detalle de Vehículo — ${vehicle?.licensePlate || ''}`}
      open={Boolean(vehicle)}
      onClose={onClose}
      width={660}
    >
      {vehicle && (
        <Space orientation="vertical" size="middle" style={{ width: '100%', marginTop: 16 }}>
          <Descriptions bordered column={1} size="small">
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

          <Card
            size="small"
            title={
              <Space>
                <span>Mantenimientos y Gastos Asociados ({totalCount})</span>
                {totalCount > 0 && (
                  <Tag color="volcano">Total: {formatCurrency(totalSpent)}</Tag>
                )}
              </Space>
            }
            extra={
              isCoordinator && (
                <Space size="small">
                  <Button
                    size="small"
                    type="link"
                    icon={<PlusOutlined />}
                    onClick={() => handleGoToVehicleMaintenances(true)}
                  >
                    Registrar gasto
                  </Button>
                  {totalCount > 0 && (
                    <Button
                      size="small"
                      type="link"
                      icon={<ArrowRightOutlined />}
                      onClick={() => handleGoToVehicleMaintenances(false)}
                    >
                      Ver todos
                    </Button>
                  )}
                </Space>
              )
            }
          >
            {loadingMaintenances ? (
              <Skeleton active paragraph={{ rows: 2 }} />
            ) : maintenances.length === 0 ? (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="Este vehículo no registra gastos ni mantenimientos"
              />
            ) : (
              <List
                size="small"
                dataSource={maintenances}
                renderItem={(item) => (
                  <List.Item extra={<strong>{formatCurrency(item.price)}</strong>}>
                    <List.Item.Meta
                      title={
                        <Space size="small">
                          <MaintenanceTypeTag type={item.vehicleMaintenanceType} />
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {formatDate(item.date)}
                          </Text>
                        </Space>
                      }
                      description={item.description || 'Sin detalle adicional'}
                    />
                  </List.Item>
                )}
              />
            )}
          </Card>
        </Space>
      )}
    </DetailModal>
  );
};
