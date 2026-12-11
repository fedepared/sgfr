import React from 'react';
import {
  Alert,
  Button,
  Card,
  Col,
  Empty,
  List,
  Progress,
  Row,
  Space,
  Tag,
  Typography,
} from 'antd';
import {
  ArrowRightOutlined,
  CarOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  DollarOutlined,
  InboxOutlined,
  ReloadOutlined,
  ScheduleOutlined,
  TeamOutlined,
  ToolOutlined,
  UsergroupAddOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../../components/common';
import { env } from '../../../configs/env.config';
import { ROUTES } from '../../../constants/routes.constant';
import { useFetch } from '../../../hooks';
import {
  formatCurrency,
  formatDriverName,
  formatVehicleLabel,
} from '../../../utils';
import type { DashboardMetricsResponse } from '../../../interfaces';
import { MetricCard } from './MetricCard';

const { Text } = Typography;

export interface CoordinatorDashboardProps {
  userName?: string;
}

const calcPercent = (part: number, total: number): number =>
  total > 0 ? Math.round((part / total) * 100) : 0;

export const CoordinatorDashboard: React.FC<CoordinatorDashboardProps> = ({ userName }) => {
  const navigate = useNavigate();

  const {
    data: response,
    loading,
    error,
    refetch,
  } = useFetch<DashboardMetricsResponse>(`${env.API_BASE_URL}/dashboard/metrics`);

  const metrics = response?.data;
  const deliveries = metrics?.deliveries;
  const fleet = metrics?.fleet;
  const operations = metrics?.operations;

  return (
    <div>
      <PageHeader
        title={`Panel de Administración — ${userName || 'Coordinador'}`}
        subtitle="Métricas operativas en tiempo real de entregas, disponibilidad de flota y mantenimientos"
        extra={
          <Space>
            <Button
              icon={<ReloadOutlined />}
              onClick={() => void refetch()}
              loading={loading}
            >
              Actualizar Métricas
            </Button>
            <Button
              type="primary"
              icon={<ArrowRightOutlined />}
              onClick={() => navigate(ROUTES.ROADMAPS)}
            >
              Hojas de Ruta
            </Button>
          </Space>
        }
      />

      {error && (
        <Alert
          type="error"
          showIcon
          title="No se pudieron cargar las métricas del panel"
          description={error.message}
          style={{ marginBottom: 16 }}
          action={
            <Button size="small" onClick={() => void refetch()}>
              Reintentar
            </Button>
          }
        />
      )}

      {/* 4 KPIs principales exigidos en el TP */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <MetricCard
            title="Entregas Completadas"
            value={deliveries?.completed ?? 0}
            suffix={`/ ${deliveries?.total ?? 0}`}
            subtitle={`Tasa de efectividad: ${deliveries?.completionRate ?? 0}%`}
            prefix={<CheckCircleOutlined />}
            background="#f6ffed"
            borderColor="#b7eb8f"
            valueColor="#389e0d"
            loading={loading}
            onClick={() => navigate(ROUTES.DELIVERIES)}
          />
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <MetricCard
            title="Entregas Fallidas"
            value={deliveries?.failed ?? 0}
            subtitle={`En camino: ${deliveries?.inTransit ?? 0} · Pendientes: ${deliveries?.pending ?? 0}`}
            prefix={<CloseCircleOutlined />}
            background="#fff1f0"
            borderColor="#ffa39e"
            valueColor="#cf1322"
            loading={loading}
            onClick={() => navigate(ROUTES.DELIVERIES)}
          />
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <MetricCard
            title="Disponibilidad de la Flota"
            value={fleet?.available ?? 0}
            suffix={`/ ${fleet?.total ?? 0}`}
            subtitle={`${fleet?.availabilityRate ?? 0}% disponibles · ${fleet?.inRoute ?? 0} en ruta`}
            prefix={<CarOutlined />}
            background="#f0f5ff"
            borderColor="#adc6ff"
            valueColor="#1d39c4"
            loading={loading}
            onClick={() => navigate(ROUTES.VEHICLES)}
          />
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <MetricCard
            title="Vehículos en Mantenimiento"
            value={fleet?.inMaintenance ?? 0}
            subtitle={`Fuera de servicio: ${fleet?.outOfService ?? 0} · Gastos: ${formatCurrency(operations?.totalMaintenanceExpense ?? 0)}`}
            prefix={<ToolOutlined />}
            background="#fff7e6"
            borderColor="#ffd591"
            valueColor="#d46b08"
            loading={loading}
            onClick={() => navigate(ROUTES.MAINTENANCES)}
          />
        </Col>
      </Row>

      {/* Desglose detallado de Entregas y Flota */}
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}>
          <Card
            title="Desglose de Estado de Entregas"
            extra={
              <Button type="link" size="small" onClick={() => navigate(ROUTES.DELIVERIES)}>
                Gestionar entregas
              </Button>
            }
            style={{ height: '100%' }}
          >
            <Space orientation="vertical" size="middle" style={{ width: '100%' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Text>Completadas (Entregado)</Text>
                  <Text strong style={{ color: '#389e0d' }}>
                    {deliveries?.completed ?? 0}
                  </Text>
                </div>
                <Progress
                  percent={calcPercent(deliveries?.completed ?? 0, deliveries?.total ?? 0)}
                  strokeColor="#52c41a"
                  size="small"
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Text>En Camino</Text>
                  <Text strong style={{ color: '#d48806' }}>
                    {deliveries?.inTransit ?? 0}
                  </Text>
                </div>
                <Progress
                  percent={calcPercent(deliveries?.inTransit ?? 0, deliveries?.total ?? 0)}
                  strokeColor="#faad14"
                  size="small"
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Text>Pendientes (Creado / En Preparación)</Text>
                  <Text strong style={{ color: '#1677ff' }}>
                    {deliveries?.pending ?? 0}
                  </Text>
                </div>
                <Progress
                  percent={calcPercent(deliveries?.pending ?? 0, deliveries?.total ?? 0)}
                  strokeColor="#1677ff"
                  size="small"
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Text>Fallidas (Fallo en la entrega)</Text>
                  <Text strong style={{ color: '#cf1322' }}>
                    {deliveries?.failed ?? 0}
                  </Text>
                </div>
                <Progress
                  percent={calcPercent(deliveries?.failed ?? 0, deliveries?.total ?? 0)}
                  strokeColor="#ff4d4f"
                  size="small"
                />
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 12px',
                  background: '#fafafa',
                  borderRadius: 8,
                  border: '1px solid #f0f0f0',
                }}
              >
                <Space size="small">
                  <InboxOutlined style={{ color: '#8c8c8c' }} />
                  <Text type="secondary">Sin hoja de ruta asignada:</Text>
                  <Tag color={(deliveries?.unassigned ?? 0) > 0 ? 'warning' : 'success'}>
                    {deliveries?.unassigned ?? 0}
                  </Tag>
                </Space>
                <Button type="link" size="small" onClick={() => navigate(ROUTES.ROADMAPS)}>
                  Asignar a ruta
                </Button>
              </div>
            </Space>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card
            title="Estado de la Flota y Unidades en Taller"
            extra={
              <Button type="link" size="small" onClick={() => navigate(ROUTES.VEHICLES)}>
                Ver flota completa
              </Button>
            }
            style={{ height: '100%' }}
          >
            <Space orientation="vertical" size="middle" style={{ width: '100%' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <Text>Flota Operativa (Disponibles + En ruta)</Text>
                  <Text strong>{fleet?.operationalRate ?? 0}%</Text>
                </div>
                <Progress
                  percent={fleet?.operationalRate ?? 0}
                  strokeColor="#1677ff"
                  size="small"
                />
                <Space wrap size="small" style={{ marginTop: 8 }}>
                  <Tag color="success">Disponibles: {fleet?.available ?? 0}</Tag>
                  <Tag color="processing">En ruta: {fleet?.inRoute ?? 0}</Tag>
                  <Tag color="warning">En mantenimiento: {fleet?.inMaintenance ?? 0}</Tag>
                  <Tag color="error">Fuera de servicio: {fleet?.outOfService ?? 0}</Tag>
                </Space>
              </div>

              <div>
                <Text strong style={{ display: 'block', marginBottom: 8 }}>
                  Unidades actualmente en mantenimiento ({fleet?.vehiclesInMaintenance.length ?? 0})
                </Text>
                {!fleet?.vehiclesInMaintenance.length ? (
                  <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description="No hay vehículos en mantenimiento en este momento"
                    style={{ margin: '12px 0' }}
                  />
                ) : (
                  <List
                    size="small"
                    bordered
                    dataSource={fleet.vehiclesInMaintenance}
                    renderItem={(vehicle) => (
                      <List.Item
                        actions={[
                          <Button
                            key="maint"
                            type="link"
                            size="small"
                            onClick={() =>
                              navigate(`${ROUTES.MAINTENANCES}?vehicle=${vehicle._id}`)
                            }
                          >
                            Ver gastos
                          </Button>,
                        ]}
                      >
                        <Space wrap size="small">
                          <ToolOutlined style={{ color: '#d46b08' }} />
                          <strong>{vehicle.licensePlate}</strong>
                          <Tag color="blue">{vehicle.vehicleType}</Tag>
                          <Text type="secondary">({vehicle.capacity.toLocaleString()} kg)</Text>
                        </Space>
                      </List.Item>
                    )}
                  />
                )}
              </div>
            </Space>
          </Card>
        </Col>
      </Row>

      {/* Hojas de ruta del día + Resumen general */}
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={16}>
          <Card
            title={
              <Space>
                <ScheduleOutlined style={{ color: '#1677ff' }} />
                <span>
                  Hojas de Ruta Programadas Hoy ({operations?.todayRoadMapsCount ?? 0})
                </span>
              </Space>
            }
            extra={
              <Button type="link" size="small" onClick={() => navigate(ROUTES.ROADMAPS)}>
                Ver todas
              </Button>
            }
            style={{ height: '100%' }}
          >
            {!operations?.todayRoadMaps.length ? (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="No hay hojas de ruta programadas para el día de hoy"
              />
            ) : (
              <List
                size="small"
                dataSource={operations.todayRoadMaps}
                renderItem={(rm) => {
                  const total = rm.deliveries?.length || 0;
                  const delivered = (rm.deliveries || []).filter(
                    (d) => d.status === 'Entregado'
                  ).length;
                  const failed = (rm.deliveries || []).filter(
                    (d) => d.status === 'Fallo en la entrega'
                  ).length;

                  return (
                    <List.Item>
                      <Space
                        style={{
                          width: '100%',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                        }}
                      >
                        <Space wrap size="small">
                          <Tag icon={<CarOutlined />} color="geekblue">
                            {formatVehicleLabel(rm.vehicle)}
                          </Tag>
                          <Tag icon={<UserOutlined />} color="cyan">
                            {formatDriverName(rm.driver)}
                          </Tag>
                        </Space>

                        <Space size="small">
                          <Tag color={total > 0 && delivered === total ? 'success' : 'processing'}>
                            {delivered}/{total} entregadas
                          </Tag>
                          {failed > 0 && <Tag color="error">{failed} fallida(s)</Tag>}
                        </Space>
                      </Space>
                    </List.Item>
                  );
                }}
              />
            )}
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card title="Resumen Operativo" style={{ height: '100%' }}>
            <Space orientation="vertical" size="middle" style={{ width: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Space>
                  <TeamOutlined style={{ color: '#1677ff' }} />
                  <Text>Choferes activos</Text>
                </Space>
                <Button type="link" size="small" onClick={() => navigate(ROUTES.DRIVERS)}>
                  <strong>{operations?.totalDrivers ?? 0}</strong>
                </Button>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Space>
                  <UsergroupAddOutlined style={{ color: '#52c41a' }} />
                  <Text>Clientes registrados</Text>
                </Space>
                <Button type="link" size="small" onClick={() => navigate(ROUTES.CUSTOMERS)}>
                  <strong>{operations?.totalCustomers ?? 0}</strong>
                </Button>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Space>
                  <DollarOutlined style={{ color: '#d46b08' }} />
                  <Text>Gasto acum. flota ({operations?.maintenanceRecordsCount ?? 0})</Text>
                </Space>
                <Button type="link" size="small" onClick={() => navigate(ROUTES.MAINTENANCES)}>
                  <strong>{formatCurrency(operations?.totalMaintenanceExpense ?? 0)}</strong>
                </Button>
              </div>
            </Space>
          </Card>
        </Col>
      </Row>
    </div>
  );
};
