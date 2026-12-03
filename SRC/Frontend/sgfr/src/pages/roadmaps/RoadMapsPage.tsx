import React, { useMemo, useState } from 'react';
import { App, Card, Input, Select, Space, Tag, Typography } from 'antd';
import { CalendarOutlined, CarOutlined, UserOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import {
  CrudHeaderActions,
  DataTable,
  FilterBar,
  PageHeader,
  TableActions,
} from '../../components/common';
import { roadMapService } from '../../services';
import { useFetch, usePaginatedFetch } from '../../hooks';
import { env } from '../../configs/env.config';
import {
  dateInputToIso,
  formatDate,
  formatDriverName,
  getErrorMessage,
  isSameLocalDay,
} from '../../utils';
import type {
  CreateRoadMapDTO,
  Delivery,
  Driver,
  PaginatedResponse,
  RoadMap,
  UpdateRoadMapDTO,
  Vehicle,
} from '../../interfaces';
import { VehicleStatusTag } from '../vehicles/components/VehicleStatusTag';
import { RoadMapDetailModal } from './components/RoadMapDetailModal';
import { RoadMapFormModal } from './components/RoadMapFormModal';

const { Text } = Typography;

export const RoadMapsPage: React.FC = () => {
  const [selectedVehicle, setSelectedVehicle] = useState<string | undefined>(undefined);
  const [selectedDriver, setSelectedDriver] = useState<string | undefined>(undefined);
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  const [isFormModalOpen, setIsFormModalOpen] = useState<boolean>(false);
  const [editingRoadMap, setEditingRoadMap] = useState<RoadMap | null>(null);
  const [viewingRoadMap, setViewingRoadMap] = useState<RoadMap | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [managingDelivery, setManagingDelivery] = useState<boolean>(false);

  const { message } = App.useApp();

  const { data: vehiclesResponse } = useFetch<PaginatedResponse<Vehicle>>(
    `${env.API_BASE_URL}/vehicles?limit=100`
  );
  const { data: driversResponse } = useFetch<PaginatedResponse<Driver>>(
    `${env.API_BASE_URL}/drivers?limit=100`
  );
  const { data: deliveriesResponse } = useFetch<PaginatedResponse<Delivery>>(
    `${env.API_BASE_URL}/deliveries?limit=100`
  );

  const vehiclesList = useMemo(() => vehiclesResponse?.data || [], [vehiclesResponse]);
  const driversList = useMemo(() => driversResponse?.data || [], [driversResponse]);
  const deliveriesList = useMemo(() => deliveriesResponse?.data || [], [deliveriesResponse]);

  const {
    items: roadMaps,
    pagination: paginationInfo,
    loading,
    refetch,
    currentPage,
    pageSize,
    setCurrentPage,
    handleTableChange,
  } = usePaginatedFetch<RoadMap>({
    endpoint: '/roadmaps',
    filters: {
      vehicle: selectedVehicle,
      driver: selectedDriver,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
    },
    errorMessage: 'Error al conectar con la base de datos de hojas de ruta.',
  });

  const handleResetFilters = () => {
    setSelectedVehicle(undefined);
    setSelectedDriver(undefined);
    setStartDate('');
    setEndDate('');
    setCurrentPage(1);
  };

  const handleOpenCreateModal = () => {
    setEditingRoadMap(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (roadMap: RoadMap) => {
    setEditingRoadMap(roadMap);
    setIsFormModalOpen(true);
  };

  const handleCloseFormModal = () => {
    setIsFormModalOpen(false);
    setEditingRoadMap(null);
  };

  const handleFormSubmit = async (values: CreateRoadMapDTO) => {
    setSubmitting(true);
    try {
      const isoDate = dateInputToIso(values.date);

      if (editingRoadMap) {
        const updatePayload: UpdateRoadMapDTO = {
          date: isoDate,
          vehicle: values.vehicle,
          driver: values.driver,
          deliveries: values.deliveries || [],
        };
        await roadMapService.update(editingRoadMap._id, updatePayload);
        message.success('Hoja de ruta actualizada exitosamente.');
      } else {
        const createPayload: CreateRoadMapDTO = {
          date: isoDate,
          vehicle: values.vehicle,
          driver: values.driver,
          deliveries: values.deliveries || [],
        };
        await roadMapService.create(createPayload);
        message.success('Hoja de ruta creada exitosamente.');
      }

      handleCloseFormModal();
      void refetch();
    } catch (err: unknown) {
      message.error(getErrorMessage(err, 'Error al procesar la hoja de ruta.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteRoadMap = async (id: string) => {
    try {
      await roadMapService.delete(id);
      message.success('Hoja de ruta eliminada con éxito.');
      void refetch();
    } catch (err: unknown) {
      message.error(getErrorMessage(err, 'Error al eliminar la hoja de ruta.'));
    }
  };

  const handleAddDelivery = async (roadMapId: string, deliveryId: string) => {
    setManagingDelivery(true);
    try {
      const updated = await roadMapService.addDelivery(roadMapId, deliveryId);
      setViewingRoadMap(updated);
      message.success('Entrega vinculada a la hoja de ruta.');
      void refetch();
    } catch (err: unknown) {
      message.error(getErrorMessage(err, 'No se pudo vincular la entrega.'));
    } finally {
      setManagingDelivery(false);
    }
  };

  const handleRemoveDelivery = async (roadMapId: string, deliveryId: string) => {
    setManagingDelivery(true);
    try {
      const updated = await roadMapService.removeDelivery(roadMapId, deliveryId);
      setViewingRoadMap(updated);
      message.success('Entrega desvinculada de la hoja de ruta.');
      void refetch();
    } catch (err: unknown) {
      message.error(getErrorMessage(err, 'No se pudo desvincular la entrega.'));
    } finally {
      setManagingDelivery(false);
    }
  };

  const columns: ColumnsType<RoadMap> = [
    {
      title: 'Fecha',
      dataIndex: 'date',
      key: 'date',
      render: (date: string) => (
        <Space>
          <CalendarOutlined style={{ color: '#1677ff' }} />
          <strong>{formatDate(date)}</strong>
          {isSameLocalDay(date) && <Tag color="blue">Hoy</Tag>}
        </Space>
      ),
      sorter: (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    },
    {
      title: 'Vehículo',
      dataIndex: 'vehicle',
      key: 'vehicle',
      render: (vehicle: Vehicle | string) => {
        if (typeof vehicle === 'string' || !vehicle) {
          return <Text type="secondary">{vehicle || 'Sin vehículo'}</Text>;
        }
        return (
          <Space wrap size="small">
            <CarOutlined style={{ color: '#1677ff' }} />
            <strong>{vehicle.licensePlate}</strong>
            <Tag color="blue">{vehicle.vehicleType}</Tag>
            <VehicleStatusTag status={vehicle.status} compact />
          </Space>
        );
      },
    },
    {
      title: 'Chofer',
      dataIndex: 'driver',
      key: 'driver',
      render: (driver: Driver | string) => {
        if (typeof driver === 'string' || !driver) {
          return <Text type="secondary">{driver || 'Sin chofer'}</Text>;
        }
        return (
          <Space>
            <UserOutlined style={{ color: '#52c41a' }} />
            <div>
              <strong>{formatDriverName(driver)}</strong>
              <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                DNI: {driver.idCard?.toLocaleString()}
              </div>
            </div>
          </Space>
        );
      },
    },
    {
      title: 'Entregas',
      dataIndex: 'deliveries',
      key: 'deliveries',
      render: (deliveries: Array<Delivery | string>) => {
        const list = (deliveries || []).filter((d): d is Delivery => typeof d !== 'string');
        const total = deliveries?.length || 0;
        const delivered = list.filter((d) => d.status === 'Entregado').length;
        const failed = list.filter((d) => d.status === 'Fallo en la entrega').length;

        if (total === 0) {
          return <Tag color="default">Sin entregas</Tag>;
        }

        return (
          <Space wrap size="small">
            <Tag color={delivered === total ? 'success' : 'processing'}>
              {delivered}/{total} entregadas
            </Tag>
            {failed > 0 && <Tag color="error">{failed} fallida(s)</Tag>}
          </Space>
        );
      },
    },
    {
      title: 'Acciones',
      key: 'actions',
      render: (_: unknown, record: RoadMap) => (
        <TableActions
          onView={() => setViewingRoadMap(record)}
          onEdit={() => handleOpenEditModal(record)}
          onDelete={() => handleDeleteRoadMap(record._id)}
          viewTooltip="Ver detalle y gestionar entregas"
          editTooltip="Editar hoja de ruta"
          deleteTooltip="Eliminar hoja de ruta"
          deleteTitle="¿Eliminar hoja de ruta?"
          deleteDescription={`¿Estás seguro de eliminar la hoja de ruta del ${formatDate(record.date)}? Las entregas no serán eliminadas.`}
        />
      ),
    },
  ];

  const hasActiveFilters = Boolean(selectedVehicle || selectedDriver || startDate || endDate);

  return (
    <div>
      <PageHeader
        title="Hojas de Ruta"
        subtitle="Planificación diaria asignando vehículo, chofer y conjunto de entregas por fecha"
        extra={
          <CrudHeaderActions
            onRefresh={refetch}
            loading={loading}
            onCreate={handleOpenCreateModal}
            createLabel="Nueva Hoja de Ruta"
          />
        }
      />

      <Card>
        <FilterBar onReset={handleResetFilters} hasActiveFilters={hasActiveFilters}>
          <Select
            placeholder="Filtrar por Vehículo"
            allowClear
            showSearch
            optionFilterProp="label"
            style={{ width: 210 }}
            value={selectedVehicle}
            onChange={(val) => {
              setSelectedVehicle(val);
              setCurrentPage(1);
            }}
            options={vehiclesList.map((v) => ({
              label: `${v.licensePlate} (${v.vehicleType})`,
              value: v._id,
            }))}
          />

          <Select
            placeholder="Filtrar por Chofer"
            allowClear
            showSearch
            optionFilterProp="label"
            style={{ width: 220 }}
            value={selectedDriver}
            onChange={(val) => {
              setSelectedDriver(val);
              setCurrentPage(1);
            }}
            options={driversList.map((d) => ({
              label: `${formatDriverName(d)} (${d.idCard})`,
              value: d._id,
            }))}
          />

          <Input
            type="date"
            aria-label="Fecha desde"
            placeholder="Desde"
            style={{ width: 155 }}
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              setCurrentPage(1);
            }}
          />

          <Input
            type="date"
            aria-label="Fecha hasta"
            placeholder="Hasta"
            style={{ width: 155 }}
            value={endDate}
            onChange={(e) => {
              setEndDate(e.target.value);
              setCurrentPage(1);
            }}
          />
        </FilterBar>

        <DataTable<RoadMap>
          columns={columns}
          dataSource={roadMaps}
          loading={loading}
          paginationInfo={paginationInfo}
          currentPage={currentPage}
          pageSize={pageSize}
          entityLabel="hojas de ruta"
          onChange={handleTableChange}
        />
      </Card>

      <RoadMapFormModal
        open={isFormModalOpen}
        editingRoadMap={editingRoadMap}
        vehiclesList={vehiclesList}
        driversList={driversList}
        deliveriesList={deliveriesList}
        submitting={submitting}
        onCancel={handleCloseFormModal}
        onSubmit={handleFormSubmit}
      />

      <RoadMapDetailModal
        roadMap={viewingRoadMap}
        deliveriesList={deliveriesList}
        canManageDeliveries
        managingDelivery={managingDelivery}
        onAddDelivery={handleAddDelivery}
        onRemoveDelivery={handleRemoveDelivery}
        onClose={() => setViewingRoadMap(null)}
      />
    </div>
  );
};
