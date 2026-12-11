import React, { useMemo } from 'react';
import { Button, Col, Row } from 'antd';
import {
  ArrowRightOutlined,
  CarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CompassOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../../components/common';
import { env } from '../../../configs/env.config';
import { ROUTES } from '../../../constants/routes.constant';
import { useFetch } from '../../../hooks';
import type { Delivery, RoadMap } from '../../../interfaces';
import { MetricCard } from './MetricCard';

export interface DriverHomeSummaryProps {
  userName?: string;
}

interface TodayRoadMapResponse {
  status: string;
  data: RoadMap;
}

export const DriverHomeSummary: React.FC<DriverHomeSummaryProps> = ({ userName }) => {
  const navigate = useNavigate();

  const { data: response, loading, error } = useFetch<TodayRoadMapResponse>(
    `${env.API_BASE_URL}/roadmaps/today`
  );

  const roadMap = error ? null : (response?.data ?? null);

  const summary = useMemo(() => {
    const deliveries = (roadMap?.deliveries || []).filter(
      (d): d is Delivery => typeof d !== 'string'
    );
    const total = deliveries.length;
    const completed = deliveries.filter((d) => d.status === 'Entregado').length;
    const failed = deliveries.filter((d) => d.status === 'Fallo en la entrega').length;
    const remaining = total - completed - failed;
    const vehicleLabel =
      roadMap && typeof roadMap.vehicle !== 'string'
        ? roadMap.vehicle.licensePlate
        : 'Sin asignar';
    const vehicleSubtitle =
      roadMap && typeof roadMap.vehicle !== 'string'
        ? `${roadMap.vehicle.vehicleType} (${roadMap.vehicle.capacity.toLocaleString()} kg)`
        : 'Sin hoja de ruta activa hoy';

    return { total, completed, failed, remaining, vehicleLabel, vehicleSubtitle };
  }, [roadMap]);

  return (
    <div>
      <PageHeader
        title={`¡Bienvenido, ${userName || 'Chofer'}!`}
        subtitle="Resumen rápido de tu jornada de reparto del día"
        extra={
          <Button
            type="primary"
            icon={<ArrowRightOutlined />}
            onClick={() => navigate(ROUTES.MY_ROADMAP)}
          >
            Ver Mi Hoja de Ruta
          </Button>
        }
      />

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <MetricCard
            title="Entregas de Hoy"
            value={summary.total}
            subtitle={roadMap ? 'Asignadas en tu hoja de ruta' : 'Sin ruta asignada para hoy'}
            prefix={<CompassOutlined style={{ color: '#1677ff' }} />}
            background="#f0f5ff"
            borderColor="#adc6ff"
            loading={loading}
            onClick={() => navigate(ROUTES.MY_ROADMAP)}
          />
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <MetricCard
            title="Entregas Completadas"
            value={summary.completed}
            suffix={`/ ${summary.total}`}
            subtitle={summary.failed > 0 ? `${summary.failed} con incidencia` : 'Sin entregas fallidas'}
            prefix={<CheckCircleOutlined />}
            background="#f6ffed"
            borderColor="#b7eb8f"
            valueColor="#389e0d"
            loading={loading}
            onClick={() => navigate(ROUTES.MY_ROADMAP)}
          />
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <MetricCard
            title="Pendientes / En Camino"
            value={summary.remaining}
            subtitle="Por completar en la jornada"
            prefix={<ClockCircleOutlined />}
            background="#fffbe6"
            borderColor="#ffe58f"
            valueColor="#d48806"
            loading={loading}
            onClick={() => navigate(ROUTES.MY_ROADMAP)}
          />
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <MetricCard
            title="Vehículo Asignado"
            value={summary.vehicleLabel}
            subtitle={summary.vehicleSubtitle}
            prefix={<CarOutlined style={{ color: '#722ed1' }} />}
            background="#f9f0ff"
            borderColor="#d3adf7"
            loading={loading}
            onClick={() => navigate(ROUTES.VEHICLES)}
          />
        </Col>
      </Row>
    </div>
  );
};
