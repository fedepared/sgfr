import React, { useState } from 'react';
import { App, Card, Select, Space, Tag } from 'antd';
import { CarOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import {
  CrudHeaderActions,
  DataTable,
  FilterBar,
  PageHeader,
  TableActions,
} from '../../components/common';
import { vehicleService } from '../../services';
import { useAuth, usePaginatedFetch } from '../../hooks';
import { ROLES } from '../../constants/roles.constant';
import { getErrorMessage } from '../../utils';
import {
  VEHICLE_STATUSES,
  VEHICLE_TYPES,
  type CreateVehicleDTO,
  type UpdateVehicleDTO,
  type Vehicle,
  type VehicleStatus,
  type VehicleType,
} from '../../interfaces';
import { VehicleDetailModal } from './components/VehicleDetailModal';
import { VehicleFormModal } from './components/VehicleFormModal';
import { VehicleStatusTag } from './components/VehicleStatusTag';

export const VehiclesPage: React.FC = () => {
  const [selectedStatus, setSelectedStatus] = useState<string | undefined>(undefined);
  const [selectedType, setSelectedType] = useState<string | undefined>(undefined);

  const [isFormModalOpen, setIsFormModalOpen] = useState<boolean>(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [viewingVehicle, setViewingVehicle] = useState<Vehicle | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const { user } = useAuth();
  const { message } = App.useApp();
  const isCoordinator = user?.role === ROLES.COORDINATOR;

  const {
    items: vehicles,
    pagination: paginationInfo,
    loading,
    refetch,
    currentPage,
    pageSize,
    setCurrentPage,
    searchTerm,
    appliedSearch,
    setSearchTerm,
    handleSearch,
    resetSearch,
    handleTableChange,
  } = usePaginatedFetch<Vehicle>({
    endpoint: '/vehicles',
    filters: { status: selectedStatus, vehicleType: selectedType },
    errorMessage: 'Error al conectar con la base de datos de vehículos.',
  });

  const handleResetFilters = () => {
    setSelectedStatus(undefined);
    setSelectedType(undefined);
    resetSearch();
  };

  const handleOpenCreateModal = () => {
    setEditingVehicle(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (vehicle: Vehicle) => {
    setEditingVehicle(vehicle);
    setIsFormModalOpen(true);
  };

  const handleCloseFormModal = () => {
    setIsFormModalOpen(false);
    setEditingVehicle(null);
  };

  const handleFormSubmit = async (values: CreateVehicleDTO) => {
    setSubmitting(true);
    try {
      const payload = {
        licensePlate: values.licensePlate.trim().toUpperCase(),
        capacity: Number(values.capacity),
        vehicleType: values.vehicleType,
        status: values.status,
      };

      if (editingVehicle) {
        await vehicleService.update(editingVehicle._id, payload as UpdateVehicleDTO);
        message.success(`Vehículo ${payload.licensePlate} actualizado exitosamente.`);
      } else {
        await vehicleService.create(payload);
        message.success(`Vehículo ${payload.licensePlate} registrado exitosamente.`);
      }

      handleCloseFormModal();
      void refetch();
    } catch (err: unknown) {
      message.error(getErrorMessage(err, 'Error al procesar la operación con el vehículo.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteVehicle = async (id: string, plate: string) => {
    try {
      await vehicleService.delete(id);
      message.success(`Vehículo ${plate} eliminado exitosamente.`);
      void refetch();
    } catch (err: unknown) {
      message.error(getErrorMessage(err, 'Error al eliminar el vehículo.'));
    }
  };

  const handleQuickStatusChange = async (vehicle: Vehicle, newStatus: VehicleStatus) => {
    try {
      await vehicleService.updateStatus(vehicle._id, newStatus);
      message.success(`Estado de ${vehicle.licensePlate} actualizado a ${newStatus}.`);
      void refetch();
    } catch (err: unknown) {
      message.error(getErrorMessage(err, 'No se pudo actualizar el estado del vehículo.'));
    }
  };

  const columns: ColumnsType<Vehicle> = [
    {
      title: 'Patente / Matrícula',
      dataIndex: 'licensePlate',
      key: 'licensePlate',
      render: (text: string) => (
        <Space>
          <CarOutlined style={{ color: '#1677ff' }} />
          <strong>{text}</strong>
        </Space>
      ),
    },
    {
      title: 'Tipo de Vehículo',
      dataIndex: 'vehicleType',
      key: 'vehicleType',
      render: (type: VehicleType) => <Tag color="blue">{type}</Tag>,
    },
    {
      title: 'Capacidad (kg)',
      dataIndex: 'capacity',
      key: 'capacity',
      render: (capacity: number) => `${capacity.toLocaleString()} kg`,
      sorter: (a, b) => a.capacity - b.capacity,
    },
    {
      title: 'Estado',
      dataIndex: 'status',
      key: 'status',
      render: (status: VehicleStatus, record: Vehicle) => {
        if (!isCoordinator) {
          return <VehicleStatusTag status={status} />;
        }

        return (
          <Select
            size="small"
            value={status}
            onChange={(val) => void handleQuickStatusChange(record, val)}
            style={{ width: 150 }}
            options={VEHICLE_STATUSES.map((s) => ({
              label: <VehicleStatusTag status={s} compact />,
              value: s,
            }))}
          />
        );
      },
    },
    {
      title: 'Acciones',
      key: 'actions',
      render: (_: unknown, record: Vehicle) => (
        <TableActions
          onView={() => setViewingVehicle(record)}
          onEdit={() => handleOpenEditModal(record)}
          onDelete={() => handleDeleteVehicle(record._id, record.licensePlate)}
          canEdit={isCoordinator}
          canDelete={isCoordinator}
          editTooltip="Editar vehículo"
          deleteTooltip="Eliminar vehículo"
          deleteTitle="¿Eliminar vehículo?"
          deleteDescription={`¿Estás seguro de que deseas eliminar el vehículo ${record.licensePlate}?`}
        />
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Gestión de Vehículos"
        subtitle="Alta, baja, modificación y control de disponibilidad de la flota automotriz"
        extra={
          <CrudHeaderActions
            onRefresh={refetch}
            loading={loading}
            onCreate={handleOpenCreateModal}
            createLabel="Nuevo Vehículo"
            canCreate={isCoordinator}
          />
        }
      />

      <Card>
        <FilterBar
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          onSearch={handleSearch}
          searchPlaceholder="Buscar por patente..."
          searchWidth={220}
          onReset={handleResetFilters}
          hasActiveFilters={Boolean(appliedSearch || selectedStatus || selectedType)}
        >
          <Select
            placeholder="Filtrar por tipo"
            allowClear
            style={{ width: 170 }}
            value={selectedType}
            onChange={(val) => {
              setSelectedType(val);
              setCurrentPage(1);
            }}
            options={VEHICLE_TYPES.map((t) => ({ label: t, value: t }))}
          />

          <Select
            placeholder="Filtrar por estado"
            allowClear
            style={{ width: 180 }}
            value={selectedStatus}
            onChange={(val) => {
              setSelectedStatus(val);
              setCurrentPage(1);
            }}
            options={VEHICLE_STATUSES.map((s) => ({ label: s, value: s }))}
          />
        </FilterBar>

        <DataTable<Vehicle>
          columns={columns}
          dataSource={vehicles}
          loading={loading}
          paginationInfo={paginationInfo}
          currentPage={currentPage}
          pageSize={pageSize}
          entityLabel="vehículos"
          onChange={handleTableChange}
        />
      </Card>

      <VehicleFormModal
        open={isFormModalOpen}
        editingVehicle={editingVehicle}
        submitting={submitting}
        onCancel={handleCloseFormModal}
        onSubmit={handleFormSubmit}
      />

      <VehicleDetailModal
        vehicle={viewingVehicle}
        onClose={() => setViewingVehicle(null)}
      />
    </div>
  );
};
