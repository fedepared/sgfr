import React, { useMemo, useState } from 'react';
import {
  Alert,
  App,
  Button,
  Card,
  Col,
  Empty,
  Progress,
  Row,
  Select,
  Skeleton,
  Space,
  Statistic,
  Tag,
  Typography,
} from 'antd';
import {
  CarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  EditOutlined,
  EnvironmentOutlined,
  EyeOutlined,
  MessageOutlined,
  ReloadOutlined,
  UserOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import { PageHeader } from '../../components/common';
import { deliveryService } from '../../services';
import { useFetch } from '../../hooks';
import { env } from '../../configs/env.config';
import {
  formatCustomerName,
  formatDate,
  formatDriverName,
  formatLicenseLabel,
  getErrorMessage,
} from '../../utils';
import {
  DELIVERY_STATUSES,
  TIME_RANGES,
  type Delivery,
  type RoadMap,
  type UpdateDeliveryStatusDTO,
} from '../../interfaces';
import { DeliveryDetailModal } from '../deliveries/components/DeliveryDetailModal';
import { DeliveryStatusTag } from '../deliveries/components/DeliveryStatusTag';
import { DeliveryStatusUpdateModal } from '../deliveries/components/DeliveryStatusUpdateModal';
import { VehicleStatusTag } from '../vehicles/components/VehicleStatusTag';

const { Text, Title } = Typography;

interface TodayRoadMapResponse {
  status: string;
  data: RoadMap;
}

export const MyRoadMapPage: React.FC = () => {
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const [updatingDelivery, setUpdatingDelivery] = useState<Delivery | null>(null);
  const [viewingDelivery, setViewingDelivery] = useState<Delivery | null>(null);
  const [submittingStatus, setSubmittingStatus] = useState<boolean>(false);
  const [addingObservation, setAddingObservation] = useState<boolean>(false);

  const { message } = App.useApp();

  const {
    data: roadMapResponse,
    loading,
    error,
    refetch: fetchTodayRoadMap,
    setData: setRoadMapResponse,
  } = useFetch<TodayRoadMapResponse>(`${env.API_BASE_URL}/roadmaps/today`);

  const roadMap = error ? null : (roadMapResponse?.data ?? null);

  const { emptyReason, errorMsg } = useMemo(() => {
    if (!error) return { emptyReason: null, errorMsg: null };
    const msg = error.message || 'No se pudo obtener tu hoja de ruta del día.';
    const lower = msg.toLowerCase();
    if (
      lower.includes('no tienes una hoja de ruta') ||
      lower.includes('no se encontró un perfil de chofer')
    ) {
      return { emptyReason: msg, errorMsg: null };
    }
    return { emptyReason: null, errorMsg: msg };
  }, [error]);

  const deliveries = useMemo(() => {
    if (!roadMap?.deliveries) return [];
    const list = roadMap.deliveries.filter((d): d is Delivery => typeof d !== 'string');
    return [...list].sort(
      (a, b) => TIME_RANGES.indexOf(a.timeRange) - TIME_RANGES.indexOf(b.timeRange)
    );
  }, [roadMap]);

  const filteredDeliveries = useMemo(() => {
    if (!statusFilter) return deliveries;
    return deliveries.filter((d) => d.status === statusFilter);
  }, [deliveries, statusFilter]);

  const stats = useMemo(() => {
    const total = deliveries.length;
    const delivered = deliveries.filter((d) => d.status === 'Entregado').length;
    const failed = deliveries.filter((d) => d.status === 'Fallo en la entrega').length;
    const pending = total - delivered - failed;
    const percent = total > 0 ? Math.round((delivered / total) * 100) : 0;
    return { total, delivered, failed, pending, percent };
  }, [deliveries]);

  const syncUpdatedDelivery = (updated: Delivery) => {
    setRoadMapResponse((prev) => {
      if (!prev?.data) return prev;
      return {
        ...prev,
        data: {
          ...prev.data,
          deliveries: prev.data.deliveries.map((d) => {
            const dId = typeof d === 'string' ? d : d._id;
            return dId === updated._id ? updated : d;
          }),
        },
      };
    });
  };

  const handleUpdateDeliveryStatus = async (
    deliveryId: string,
    values: UpdateDeliveryStatusDTO
  ) => {
    setSubmittingStatus(true);
    try {
      const updated = await deliveryService.updateStatus(deliveryId, values);
      syncUpdatedDelivery(updated);
      setUpdatingDelivery(null);
      message.success(`Estado actualizado a "${updated.status}".`);
    } catch (err: unknown) {
      message.error(getErrorMessage(err, 'No se pudo actualizar el estado de la entrega.'));
    } finally {
      setSubmittingStatus(false);
    }
  };

  const handleAddObservation = async (deliveryId: string, detail: string) => {
    setAddingObservation(true);
    try {
      const updated = await deliveryService.addAnnotation(deliveryId, { detail });
      syncUpdatedDelivery(updated);
      setViewingDelivery(updated);
      message.success('Observación agregada exitosamente.');
    } catch (err: unknown) {
      message.error(getErrorMessage(err, 'No se pudo agregar la observación.'));
    } finally {
      setAddingObservation(false);
    }
  };

  const vehicleObj = roadMap && typeof roadMap.vehicle !== 'string' ? roadMap.vehicle : null;
  const driverObj = roadMap && typeof roadMap.driver !== 'string' ? roadMap.driver : null;

  return (
    <div>
      <PageHeader
        title="Mi Hoja de Ruta del Día"
        subtitle={`Seguimiento de entregas asignadas del (${formatDate(new Date().toISOString())})`}
        extra={
          <Button
            icon={<ReloadOutlined />}
            onClick={() => void fetchTodayRoadMap()}
            loading={loading}
          >
          </Button>
        }
      />

      {loading ? (
        <Card>
          <Skeleton active paragraph={{ rows: 6 }} />
        </Card>
      ) : errorMsg ? (
        <Alert
          type="error"
          showIcon
          title="Error al cargar la hoja de ruta"
          description={errorMsg}
          action={
            <Button size="small" onClick={() => void fetchTodayRoadMap()}>
              Reintentar
            </Button>
          }
        />
      ) : !roadMap ? (
        <Card>
          <Empty
            description={
              <Space orientation="vertical" size={4}>
                <Text strong>
                  {emptyReason || 'No tienes una hoja de ruta asignada para el día de hoy.'}
                </Text>
                <Text type="secondary">
                  Cuando el coordinador de logística te asigne una ruta para hoy, aparecerá aquí
                  automáticamente.
                </Text>
              </Space>
            }
          >
            <Button type="primary" icon={<ReloadOutlined />} onClick={() => void fetchTodayRoadMap()}>
              Volver a consultar
            </Button>
          </Empty>
        </Card>
      ) : (
        <Space orientation="vertical" size="large" style={{ width: '100%' }}>
          {/* Resumen de vehículo, chofer y progreso */}
          <Row gutter={[16, 16]}>
            <Col xs={24} md={10}>
              <Card
                size="small"
                title={
                  <Space>
                    <CarOutlined style={{ color: '#ea580c' }} />
                    <span>Vehículo y Chofer Asignados</span>
                  </Space>
                }
                style={{ height: '100%' }}
              >
                <Space orientation="vertical" size={8} style={{ width: '100%' }}>
                  {vehicleObj ? (
                    <Space wrap>
                      <Title level={5} style={{ margin: 0 }}>
                        {vehicleObj.licensePlate}
                      </Title>
                      <Tag color="gold">{vehicleObj.vehicleType}</Tag>
                      <Text type="secondary">{vehicleObj.capacity.toLocaleString()} kg</Text>
                      <VehicleStatusTag status={vehicleObj.status} compact />
                    </Space>
                  ) : (
                    <Text type="secondary">Vehículo no especificado</Text>
                  )}

                  {driverObj && (
                    <Space wrap size="small">
                      <UserOutlined style={{ color: '#16a34a' }} />
                      <Text strong>{formatDriverName(driverObj)}</Text>
                      {driverObj.licenseType && (
                        <Tag color="gold">{formatLicenseLabel(driverObj.licenseType)}</Tag>
                      )}
                    </Space>
                  )}
                </Space>
              </Card>
            </Col>

            <Col xs={24} md={14}>
              <Card size="small" title="Progreso de la Jornada" style={{ height: '100%' }}>
                <Row gutter={[12, 12]} align="middle">
                  <Col xs={8}>
                    <Statistic
                      title="Entregadas"
                      value={stats.delivered}
                      suffix={`/ ${stats.total}`}
                      prefix={<CheckCircleOutlined style={{ color: '#16a34a' }} />}
                    />
                  </Col>
                  <Col xs={8}>
                    <Statistic
                      title="Pendientes"
                      value={stats.pending}
                      prefix={<ClockCircleOutlined style={{ color: '#d97706' }} />}
                    />
                  </Col>
                  <Col xs={8}>
                    <Statistic
                      title="Fallidas"
                      value={stats.failed}
                      prefix={<WarningOutlined style={{ color: '#dc2626' }} />}
                    />
                  </Col>
                  <Col xs={24}>
                    <Progress
                      percent={stats.percent}
                      strokeColor={stats.percent === 100 ? '#16a34a' : '#ea580c'}
                      status={stats.percent === 100 ? 'success' : 'active'}
                    />
                  </Col>
                </Row>
              </Card>
            </Col>
          </Row>

          {/* Listado de entregas del día */}
          <Card
            title={`Entregas del Día (${filteredDeliveries.length})`}
            extra={
              <Select
                placeholder="Estado"
                allowClear
                style={{ width: 190 }}
                value={statusFilter}
                onChange={setStatusFilter}
                options={DELIVERY_STATUSES.map((s) => ({ label: s, value: s }))}
              />
            }
          >
            {filteredDeliveries.length === 0 ? (
              <Empty description="No hay entregas que coincidan con el filtro seleccionado." />
            ) : (
              <Space orientation="vertical" size="middle" style={{ width: '100%' }}>
                {filteredDeliveries.map((delivery, index) => {
                  const annotationsCount = delivery.annotations?.length || 0;
                  const lastAnnotation =
                    annotationsCount > 0 ? delivery.annotations![annotationsCount - 1] : null;

                  return (
                    <Card
                      key={delivery._id}
                      size="small"
                      hoverable
                      style={{
                        borderLeft:
                          delivery.status === 'Entregado'
                            ? '4px solid #16a34a'
                            : delivery.status === 'Fallo en la entrega'
                              ? '4px solid #dc2626'
                              : delivery.status === 'En camino'
                                ? '4px solid #ea580c'
                                : '4px solid #d97706',
                      }}
                    >
                      <Row gutter={[16, 12]} align="middle" justify="space-between">
                        <Col xs={24} lg={16}>
                          <Space orientation="vertical" size={6} style={{ width: '100%' }}>
                            <Space wrap>
                              <Tag color="default">#{index + 1}</Tag>
                              <UserOutlined style={{ color: '#ea580c' }} />
                              <strong>{formatCustomerName(delivery.customer)}</strong>
                              <DeliveryStatusTag status={delivery.status} />
                              <Tag icon={<ClockCircleOutlined />} color="default">
                                {delivery.timeRange}
                              </Tag>
                              <Text type="secondary">{delivery.distance} km</Text>
                            </Space>

                            <Space size="small">
                              <EnvironmentOutlined style={{ color: '#595959' }} />
                              <Text>{delivery.address}</Text>
                            </Space>

                            {lastAnnotation && (
                              <Space size="small">
                                <MessageOutlined style={{ color: '#8c8c8c' }} />
                                <Text type="secondary" style={{ fontSize: 13 }}>
                                  Última observación ({annotationsCount}): &ldquo;
                                  {lastAnnotation.detail}&rdquo;
                                </Text>
                              </Space>
                            )}
                          </Space>
                        </Col>

                        <Col xs={24} lg={8} style={{ textAlign: 'right' }}>
                          <Space wrap>
                            <Button
                              icon={<EyeOutlined />}
                              onClick={() => setViewingDelivery(delivery)}
                            >
                              Detalle {annotationsCount > 0 ? `(${annotationsCount})` : ''}
                            </Button>
                            <Button
                              type="primary"
                              icon={<EditOutlined />}
                              onClick={() => setUpdatingDelivery(delivery)}
                            >
                              Actualizar Estado
                            </Button>
                          </Space>
                        </Col>
                      </Row>
                    </Card>
                  );
                })}
              </Space>
            )}
          </Card>
        </Space>
      )}

      <DeliveryStatusUpdateModal
        delivery={updatingDelivery}
        submitting={submittingStatus}
        onCancel={() => setUpdatingDelivery(null)}
        onSubmit={handleUpdateDeliveryStatus}
      />

      <DeliveryDetailModal
        delivery={viewingDelivery}
        onClose={() => setViewingDelivery(null)}
        onAddObservation={handleAddObservation}
        addingObservation={addingObservation}
      />
    </div>
  );
};
