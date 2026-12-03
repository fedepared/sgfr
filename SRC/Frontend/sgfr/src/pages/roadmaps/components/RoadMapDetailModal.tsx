import React, { useMemo, useState } from 'react';
import {
  Button,
  Card,
  Descriptions,
  Empty,
  List,
  Popconfirm,
  Select,
  Space,
  Tag,
  Typography,
} from 'antd';
import {
  ClockCircleOutlined,
  DeleteOutlined,
  EnvironmentOutlined,
  PlusOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { DetailModal } from '../../../components/common';
import {
  formatCustomerName,
  formatDate,
  formatDateTime,
  formatDriverName,
  formatLicenseLabel,
  isSameLocalDay,
} from '../../../utils';
import type { Delivery, RoadMap } from '../../../interfaces';
import { DeliveryStatusTag } from '../../deliveries/components/DeliveryStatusTag';
import { VehicleStatusTag } from '../../vehicles/components/VehicleStatusTag';

const { Text } = Typography;

export interface RoadMapDetailModalProps {
  roadMap: RoadMap | null;
  deliveriesList?: Delivery[];
  canManageDeliveries?: boolean;
  managingDelivery?: boolean;
  onAddDelivery?: (roadMapId: string, deliveryId: string) => Promise<void>;
  onRemoveDelivery?: (roadMapId: string, deliveryId: string) => Promise<void>;
  onClose: () => void;
}

export const RoadMapDetailModal: React.FC<RoadMapDetailModalProps> = ({
  roadMap,
  deliveriesList = [],
  canManageDeliveries = false,
  managingDelivery = false,
  onAddDelivery,
  onRemoveDelivery,
  onClose,
}) => {
  const [deliveryToAdd, setDeliveryToAdd] = useState<string | undefined>(undefined);

  const assignedDeliveries = useMemo(() => {
    if (!roadMap?.deliveries) return [];
    return roadMap.deliveries.filter((d): d is Delivery => typeof d !== 'string');
  }, [roadMap]);

  const assignedIds = useMemo(() => {
    if (!roadMap?.deliveries) return new Set<string>();
    return new Set(roadMap.deliveries.map((d) => (typeof d === 'string' ? d : d._id)));
  }, [roadMap]);

  const availableDeliveries = useMemo(
    () => deliveriesList.filter((d) => !assignedIds.has(d._id)),
    [deliveriesList, assignedIds]
  );

  const summary = useMemo(() => {
    const total = assignedDeliveries.length;
    const delivered = assignedDeliveries.filter((d) => d.status === 'Entregado').length;
    const failed = assignedDeliveries.filter((d) => d.status === 'Fallo en la entrega').length;
    const inProgress = assignedDeliveries.filter((d) => d.status === 'En camino').length;
    return { total, delivered, failed, inProgress };
  }, [assignedDeliveries]);

  const handleLinkDelivery = async () => {
    if (!roadMap || !deliveryToAdd || !onAddDelivery) return;
    await onAddDelivery(roadMap._id, deliveryToAdd);
    setDeliveryToAdd(undefined);
  };

  const handleClose = () => {
    setDeliveryToAdd(undefined);
    onClose();
  };

  const vehicleObj = roadMap && typeof roadMap.vehicle !== 'string' ? roadMap.vehicle : null;
  const driverObj = roadMap && typeof roadMap.driver !== 'string' ? roadMap.driver : null;

  return (
    <DetailModal
      title={`Detalle de Hoja de Ruta${roadMap ? ` — ${formatDate(roadMap.date)}` : ''}`}
      open={Boolean(roadMap)}
      onClose={handleClose}
      width={760}
    >
      {roadMap && (
        <Space orientation="vertical" size="middle" style={{ width: '100%', marginTop: 16 }}>
          <Descriptions bordered column={1} size="small">
            <Descriptions.Item label="Fecha de Reparto">
              <Space>
                <strong>{formatDate(roadMap.date)}</strong>
                {isSameLocalDay(roadMap.date) && <Tag color="blue">Hoy</Tag>}
              </Space>
            </Descriptions.Item>
            <Descriptions.Item label="Vehículo">
              {vehicleObj ? (
                <Space wrap>
                  <strong>{vehicleObj.licensePlate}</strong>
                  <Tag color="blue">{vehicleObj.vehicleType}</Tag>
                  <Text type="secondary">({vehicleObj.capacity.toLocaleString()} kg)</Text>
                  <VehicleStatusTag status={vehicleObj.status} compact />
                </Space>
              ) : (
                String(roadMap.vehicle)
              )}
            </Descriptions.Item>
            <Descriptions.Item label="Chofer">
              {driverObj ? (
                <Space wrap>
                  <strong>{formatDriverName(driverObj)}</strong>
                  <Text type="secondary">DNI: {driverObj.idCard?.toLocaleString()}</Text>
                  {driverObj.licenseType && (
                    <Tag color="cyan">{formatLicenseLabel(driverObj.licenseType)}</Tag>
                  )}
                </Space>
              ) : (
                String(roadMap.driver)
              )}
            </Descriptions.Item>
            <Descriptions.Item label="Progreso de Entregas">
              <Space wrap>
                <Tag color="default">Total: {summary.total}</Tag>
                <Tag color="success">Entregadas: {summary.delivered}</Tag>
                <Tag color="processing">En camino: {summary.inProgress}</Tag>
                {summary.failed > 0 && <Tag color="error">Fallidas: {summary.failed}</Tag>}
              </Space>
            </Descriptions.Item>
            {roadMap.createdAt && (
              <Descriptions.Item label="Fecha de Creación">
                {formatDateTime(roadMap.createdAt)}
              </Descriptions.Item>
            )}
          </Descriptions>

          <Card
            size="small"
            title={`Entregas Asignadas (${assignedDeliveries.length})`}
          >
            {canManageDeliveries && onAddDelivery && (
              <Space.Compact style={{ width: '100%', marginBottom: 16 }}>
                <Select
                  showSearch
                  allowClear
                  style={{ width: '100%' }}
                  placeholder="Seleccionar una entrega para vincular a esta hoja de ruta..."
                  optionFilterProp="label"
                  value={deliveryToAdd}
                  onChange={setDeliveryToAdd}
                  options={availableDeliveries.map((d) => ({
                    label: `${formatCustomerName(d.customer)} — ${d.address} (${d.timeRange}) [${d.status}]`,
                    value: d._id,
                  }))}
                />
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  disabled={!deliveryToAdd}
                  loading={managingDelivery}
                  onClick={() => void handleLinkDelivery()}
                >
                  Vincular
                </Button>
              </Space.Compact>
            )}

            {assignedDeliveries.length === 0 ? (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="Esta hoja de ruta aún no tiene entregas asignadas"
              />
            ) : (
              <List
                size="small"
                dataSource={assignedDeliveries}
                renderItem={(delivery) => {
                  const lastAnnotation =
                    delivery.annotations && delivery.annotations.length > 0
                      ? delivery.annotations[delivery.annotations.length - 1]
                      : null;

                  return (
                    <List.Item
                      actions={
                        canManageDeliveries && onRemoveDelivery
                          ? [
                              <Popconfirm
                                key="remove"
                                title="¿Desvincular entrega?"
                                description="La entrega se quitará de esta hoja de ruta pero no se eliminará del sistema."
                                okText="Sí, desvincular"
                                cancelText="Cancelar"
                                okButtonProps={{ danger: true }}
                                onConfirm={() => void onRemoveDelivery(roadMap._id, delivery._id)}
                              >
                                <Button
                                  type="text"
                                  danger
                                  size="small"
                                  icon={<DeleteOutlined />}
                                  loading={managingDelivery}
                                >
                                  Quitar
                                </Button>
                              </Popconfirm>,
                            ]
                          : undefined
                      }
                    >
                      <List.Item.Meta
                        title={
                          <Space wrap>
                            <UserOutlined style={{ color: '#1677ff' }} />
                            <strong>{formatCustomerName(delivery.customer)}</strong>
                            <DeliveryStatusTag status={delivery.status} />
                            <Tag icon={<ClockCircleOutlined />} color="purple">
                              {delivery.timeRange}
                            </Tag>
                          </Space>
                        }
                        description={
                          <Space orientation="vertical" size={2} style={{ width: '100%' }}>
                            <Space size="small">
                              <EnvironmentOutlined style={{ color: '#8c8c8c' }} />
                              <span>{delivery.address}</span>
                              <Text type="secondary">({delivery.distance} km)</Text>
                            </Space>
                            {lastAnnotation && (
                              <Text type="secondary" style={{ fontSize: 12 }}>
                                Última observación: &ldquo;{lastAnnotation.detail}&rdquo;
                              </Text>
                            )}
                          </Space>
                        }
                      />
                    </List.Item>
                  );
                }}
              />
            )}
          </Card>
        </Space>
      )}
    </DetailModal>
  );
};
