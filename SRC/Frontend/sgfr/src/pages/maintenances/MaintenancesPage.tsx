import React, { useMemo, useState } from 'react';
import { App, Card, Col, Input, Row, Select, Space, Statistic, Tag, Tooltip, Typography } from 'antd';
import { CalendarOutlined, CarOutlined, DollarOutlined, ToolOutlined } from '@ant-design/icons';
import { useSearchParams } from 'react-router-dom';
import type { ColumnsType } from 'antd/es/table';
import {
  CrudHeaderActions,
  DataTable,
  FilterBar,
  PageHeader,
  TableActions,
} from '../../components/common';
import { vehicleMaintenanceService } from '../../services';
import { useAuth, useFetch, usePaginatedFetch } from '../../hooks';
import { ROLES } from '../../constants/roles.constant';
import { env } from '../../configs/env.config';
import { dateInputToIso, formatCurrency, formatDate, getErrorMessage } from '../../utils';
import {
  VEHICLE_MAINTENANCE_TYPES,
  type CreateVehicleMaintenanceDTO,
  type PaginatedMaintenancesResponse,
  type PaginatedResponse,
  type UpdateVehicleMaintenanceDTO,
  type Vehicle,
  type VehicleMaintenance,
  type VehicleMaintenanceType,
} from '../../interfaces';
import { MaintenanceDetailModal } from './components/MaintenanceDetailModal';
import { MaintenanceFormModal } from './components/MaintenanceFormModal';
import { MaintenanceTypeTag } from './components/MaintenanceTypeTag';

const { Text } = Typography;

export const MaintenancesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [selectedVehicle, setSelectedVehicle] = useState<string | undefined>(
    () => searchParams.get('vehicle') || undefined
  );
  const [selectedType, setSelectedType] = useState<string | undefined>(undefined);
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  const [isFormModalOpen, setIsFormModalOpen] = useState<boolean>(
    () => searchParams.get('new') === '1'
  );
  const [editingMaintenance, setEditingMaintenance] = useState<VehicleMaintenance | null>(null);
  const [viewingMaintenance, setViewingMaintenance] = useState<VehicleMaintenance | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const { user } = useAuth();
  const { message } = App.useApp();
  const isCoordinator = user?.role === ROLES.COORDINATOR;

  const { data: vehiclesResponse, refetch: refetchVehicles } = useFetch<PaginatedResponse<Vehicle>>(
    `${env.API_BASE_URL}/vehicles?limit=100`
  );
  const vehiclesList = useMemo(() => vehiclesResponse?.data || [], [vehiclesResponse]);

  const {
    items: maintenances,
    pagination: paginationInfo,
    response: maintenancesResponse,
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
  } = usePaginatedFetch<VehicleMaintenance, PaginatedMaintenancesResponse>({
    endpoint: '/maintenances',
    filters: {
      vehicle: selectedVehicle,
      vehicleMaintenanceType: selectedType,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
    },
    errorMessage: 'Error al conectar con el registro de mantenimientos y gastos.',
  });

  const totalAmount = maintenancesResponse?.summary?.totalAmount ?? 0;
  const totalRecords = paginationInfo?.totalItems ?? 0;

  const syncVehicleParam = (vehicleId: string | undefined) => {
    setSelectedVehicle(vehicleId);
    setCurrentPage(1);
    if (vehicleId) {
      setSearchParams({ vehicle: vehicleId }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const handleResetFilters = () => {
    setSelectedVehicle(undefined);
    setSelectedType(undefined);
    setStartDate('');
    setEndDate('');
    setSearchParams({}, { replace: true });
    resetSearch();
  };

  const handleOpenCreateModal = () => {
    setEditingMaintenance(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (record: VehicleMaintenance) => {
    setEditingMaintenance(record);
    setIsFormModalOpen(true);
  };

  const handleCloseFormModal = () => {
    setIsFormModalOpen(false);
    setEditingMaintenance(null);
    if (searchParams.get('new')) {
      const nextParams: Record<string, string> = {};
      if (selectedVehicle) nextParams.vehicle = selectedVehicle;
      setSearchParams(nextParams, { replace: true });
    }
  };

  const handleFormSubmit = async (values: CreateVehicleMaintenanceDTO) => {
    setSubmitting(true);
    try {
      const isoDate = values.date ? dateInputToIso(values.date) : new Date().toISOString();

      if (editingMaintenance) {
        const updatePayload: UpdateVehicleMaintenanceDTO = {
          vehicle: values.vehicle,
          vehicleMaintenanceType: values.vehicleMaintenanceType,
          price: Number(values.price),
          date: isoDate,
          description: values.description?.trim() || '',
        };
        await vehicleMaintenanceService.update(editingMaintenance._id, updatePayload);
        message.success('Registro actualizado exitosamente.');
      } else {
        const createPayload: CreateVehicleMaintenanceDTO = {
          vehicle: values.vehicle,
          vehicleMaintenanceType: values.vehicleMaintenanceType,
          price: Number(values.price),
          date: isoDate,
          description: values.description?.trim() || '',
          setVehicleInMaintenance: Boolean(values.setVehicleInMaintenance),
        };
        await vehicleMaintenanceService.create(createPayload);
        message.success('Mantenimiento o gasto registrado exitosamente.');
        if (values.setVehicleInMaintenance) {
          void refetchVehicles();
        }
      }

      handleCloseFormModal();
      void refetch();
    } catch (err: unknown) {
      message.error(getErrorMessage(err, 'Error al guardar el mantenimiento o gasto.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteMaintenance = async (id: string) => {
    try {
      await vehicleMaintenanceService.delete(id);
      message.success('Registro eliminado con éxito.');
      void refetch();
    } catch (err: unknown) {
      message.error(getErrorMessage(err, 'Error al eliminar el registro.'));
    }
  };

  const columns: ColumnsType<VehicleMaintenance> = [
    {
      title: 'Fecha',
      dataIndex: 'date',
      key: 'date',
      render: (date: string) => (
        <Space size="small">
          <CalendarOutlined style={{ color: '#1677ff' }} />
          <span>{formatDate(date)}</span>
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
          return <Text type="secondary">{vehicle || 'Vehículo eliminado'}</Text>;
        }
        return (
          <Space size="small">
            <CarOutlined style={{ color: '#1677ff' }} />
            <strong>{vehicle.licensePlate}</strong>
            <Tag color="blue">{vehicle.vehicleType}</Tag>
          </Space>
        );
      },
    },
    {
      title: 'Categoría',
      dataIndex: 'vehicleMaintenanceType',
      key: 'vehicleMaintenanceType',
      render: (type: VehicleMaintenanceType) => <MaintenanceTypeTag type={type} />,
    },
    {
      title: 'Descripción / Detalle',
      dataIndex: 'description',
      key: 'description',
      render: (desc?: string) =>
        desc?.trim() ? (
          <Tooltip title={desc}>
            <span
              style={{
                maxWidth: 280,
                display: 'inline-block',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {desc}
            </span>
          </Tooltip>
        ) : (
          <Text type="secondary">-</Text>
        ),
    },
    {
      title: 'Monto',
      dataIndex: 'price',
      key: 'price',
      render: (price: number) => <strong>{formatCurrency(price)}</strong>,
      sorter: (a, b) => a.price - b.price,
    },
    {
      title: 'Acciones',
      key: 'actions',
      render: (_: unknown, record: VehicleMaintenance) => (
        <TableActions
          onView={() => setViewingMaintenance(record)}
          onEdit={() => handleOpenEditModal(record)}
          onDelete={() => handleDeleteMaintenance(record._id)}
          canEdit={isCoordinator}
          canDelete={isCoordinator}
          editTooltip="Editar registro"
          deleteTooltip="Eliminar registro"
          deleteTitle="¿Eliminar registro?"
          deleteDescription="¿Estás seguro de eliminar este registro de mantenimiento o gasto?"
        />
      ),
    },
  ];

  const hasActiveFilters = Boolean(
    appliedSearch || selectedVehicle || selectedType || startDate || endDate
  );

  return (
    <div>
      <PageHeader
        title="Mantenimientos y Gastos de Flota"
        subtitle="Control de combustible, services programados, reparaciones y costos operativos por vehículo"
        extra={
          <CrudHeaderActions
            onRefresh={refetch}
            loading={loading}
            onCreate={handleOpenCreateModal}
            createLabel="Registrar Gasto / Mantenimiento"
            canCreate={isCoordinator}
          />
        }
      />

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12}>
          <Card size="small" style={{ background: '#fff7e6', borderColor: '#ffd591' }}>
            <Statistic
              title={
                hasActiveFilters
                  ? 'Gasto Acumulado (según filtros activos)'
                  : 'Gasto Total Acumulado de la Flota'
              }
              value={formatCurrency(totalAmount)}
              prefix={<DollarOutlined style={{ color: '#d46b08' }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12}>
          <Card size="small" style={{ background: '#f0f5ff', borderColor: '#adc6ff' }}>
            <Statistic
              title="Registros Contabilizados"
              value={totalRecords}
              prefix={<ToolOutlined style={{ color: '#1677ff' }} />}
            />
          </Card>
        </Col>
      </Row>

      <Card>
        <FilterBar
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          onSearch={handleSearch}
          searchPlaceholder="Buscar por patente o detalle..."
          searchWidth={240}
          onReset={handleResetFilters}
          hasActiveFilters={hasActiveFilters}
        >
          <Select
            placeholder="Filtrar por Vehículo"
            allowClear
            showSearch
            optionFilterProp="label"
            style={{ width: 205 }}
            value={selectedVehicle}
            onChange={(val) => syncVehicleParam(val)}
            options={vehiclesList.map((v) => ({
              label: `${v.licensePlate} (${v.vehicleType})`,
              value: v._id,
            }))}
          />

          <Select
            placeholder="Categoría (Combustible, Service...)"
            allowClear
            style={{ width: 220 }}
            value={selectedType}
            onChange={(val) => {
              setSelectedType(val);
              setCurrentPage(1);
            }}
            options={VEHICLE_MAINTENANCE_TYPES.map((t) => ({ label: t, value: t }))}
          />

          <Input
            type="date"
            aria-label="Fecha desde"
            style={{ width: 150 }}
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              setCurrentPage(1);
            }}
          />

          <Input
            type="date"
            aria-label="Fecha hasta"
            style={{ width: 150 }}
            value={endDate}
            onChange={(e) => {
              setEndDate(e.target.value);
              setCurrentPage(1);
            }}
          />
        </FilterBar>

        <DataTable<VehicleMaintenance>
          columns={columns}
          dataSource={maintenances}
          loading={loading}
          paginationInfo={paginationInfo}
          currentPage={currentPage}
          pageSize={pageSize}
          entityLabel="registros"
          onChange={handleTableChange}
        />
      </Card>

      <MaintenanceFormModal
        open={isFormModalOpen}
        editingMaintenance={editingMaintenance}
        vehiclesList={vehiclesList}
        preselectedVehicleId={selectedVehicle}
        submitting={submitting}
        onCancel={handleCloseFormModal}
        onSubmit={handleFormSubmit}
      />

      <MaintenanceDetailModal
        maintenance={viewingMaintenance}
        onClose={() => setViewingMaintenance(null)}
      />
    </div>
  );
};
