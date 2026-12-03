import React, { useMemo, useState } from 'react';
import { App, Card, Select, Space, Tag, Tooltip } from 'antd';
import { ClockCircleOutlined, UserOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import {
  CrudHeaderActions,
  DataTable,
  FilterBar,
  PageHeader,
  TableActions,
} from '../../components/common';
import { deliveryService } from '../../services';
import { useFetch, usePaginatedFetch } from '../../hooks';
import { env } from '../../configs/env.config';
import { formatCustomerName, getErrorMessage } from '../../utils';
import {
  DELIVERY_STATUSES,
  TIME_RANGES,
  type CreateDeliveryDTO,
  type Customer,
  type Delivery,
  type DeliveryStatus,
  type PaginatedResponse,
  type TimeRange,
  type UpdateDeliveryDTO,
} from '../../interfaces';
import { DeliveryDetailModal } from './components/DeliveryDetailModal';
import { DeliveryFormModal } from './components/DeliveryFormModal';
import { DeliveryStatusTag } from './components/DeliveryStatusTag';

export const DeliveriesPage: React.FC = () => {
  const [selectedStatus, setSelectedStatus] = useState<string | undefined>(undefined);
  const [selectedTimeRange, setSelectedTimeRange] = useState<string | undefined>(undefined);
  const [selectedCustomer, setSelectedCustomer] = useState<string | undefined>(undefined);

  const [isFormModalOpen, setIsFormModalOpen] = useState<boolean>(false);
  const [editingDelivery, setEditingDelivery] = useState<Delivery | null>(null);
  const [viewingDelivery, setViewingDelivery] = useState<Delivery | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [addingObservation, setAddingObservation] = useState<boolean>(false);

  const { message } = App.useApp();

  const { data: customersResponse } = useFetch<PaginatedResponse<Customer>>(
    `${env.API_BASE_URL}/customers?limit=100`
  );
  const customersList = useMemo(() => customersResponse?.data || [], [customersResponse]);

  const {
    items: deliveries,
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
  } = usePaginatedFetch<Delivery>({
    endpoint: '/deliveries',
    filters: {
      status: selectedStatus,
      timeRange: selectedTimeRange,
      customer: selectedCustomer,
    },
    errorMessage: 'Error al conectar con la base de datos de entregas.',
  });

  const handleResetFilters = () => {
    setSelectedStatus(undefined);
    setSelectedTimeRange(undefined);
    setSelectedCustomer(undefined);
    resetSearch();
  };

  const handleOpenCreateModal = () => {
    setEditingDelivery(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (delivery: Delivery) => {
    setEditingDelivery(delivery);
    setIsFormModalOpen(true);
  };

  const handleCloseFormModal = () => {
    setIsFormModalOpen(false);
    setEditingDelivery(null);
  };

  const handleFormSubmit = async (values: CreateDeliveryDTO) => {
    setSubmitting(true);
    try {
      if (editingDelivery) {
        const updatePayload: UpdateDeliveryDTO = {
          address: values.address.trim(),
          timeRange: values.timeRange,
          status: values.status,
          distance: Number(values.distance),
        };
        await deliveryService.update(editingDelivery._id, updatePayload);
        message.success('Entrega actualizada exitosamente.');
      } else {
        const createPayload: CreateDeliveryDTO = {
          customer: values.customer,
          address: values.address.trim(),
          timeRange: values.timeRange,
          status: values.status || 'Creado',
          distance: Number(values.distance),
        };
        await deliveryService.create(createPayload);
        message.success('Entrega creada exitosamente.');
      }

      handleCloseFormModal();
      void refetch();
    } catch (err: unknown) {
      message.error(getErrorMessage(err, 'Error al procesar la entrega.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteDelivery = async (id: string) => {
    try {
      await deliveryService.delete(id);
      message.success('Entrega eliminada con éxito.');
      void refetch();
    } catch (err: unknown) {
      message.error(getErrorMessage(err, 'Error al eliminar la entrega.'));
    }
  };

  const handleQuickStatusChange = async (delivery: Delivery, newStatus: DeliveryStatus) => {
    try {
      await deliveryService.updateStatus(delivery._id, { status: newStatus });
      message.success(`Estado actualizado a ${newStatus}.`);
      void refetch();
    } catch (err: unknown) {
      message.error(getErrorMessage(err, 'No se pudo actualizar el estado de la entrega.'));
    }
  };

  const handleAddObservation = async (deliveryId: string, detail: string) => {
    setAddingObservation(true);
    try {
      const updated = await deliveryService.addAnnotation(deliveryId, { detail });
      setViewingDelivery(updated);
      message.success('Observación registrada exitosamente.');
      void refetch();
    } catch (err: unknown) {
      message.error(getErrorMessage(err, 'No se pudo registrar la observación.'));
    } finally {
      setAddingObservation(false);
    }
  };

  const columns: ColumnsType<Delivery> = [
    {
      title: 'Cliente',
      dataIndex: 'customer',
      key: 'customer',
      render: (cust: Customer | string) => (
        <Space>
          <UserOutlined style={{ color: '#1677ff' }} />
          <strong>{formatCustomerName(cust)}</strong>
        </Space>
      ),
    },
    {
      title: 'Dirección de Destino',
      dataIndex: 'address',
      key: 'address',
      render: (address: string) => (
        <Tooltip title={address}>
          <span
            style={{
              maxWidth: 260,
              display: 'inline-block',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {address}
          </span>
        </Tooltip>
      ),
    },
    {
      title: 'Franja Horaria',
      dataIndex: 'timeRange',
      key: 'timeRange',
      render: (time: TimeRange) => (
        <Tag icon={<ClockCircleOutlined />} color="purple">
          {time}
        </Tag>
      ),
    },
    {
      title: 'Distancia',
      dataIndex: 'distance',
      key: 'distance',
      render: (distance: number) => `${distance} km`,
      sorter: (a, b) => a.distance - b.distance,
    },
    {
      title: 'Estado',
      dataIndex: 'status',
      key: 'status',
      render: (status: DeliveryStatus, record: Delivery) => (
        <Select
          size="small"
          value={status}
          onChange={(val) => void handleQuickStatusChange(record, val)}
          style={{ width: 165 }}
          options={DELIVERY_STATUSES.map((s) => ({
            label: <DeliveryStatusTag status={s} />,
            value: s,
          }))}
        />
      ),
    },
    {
      title: 'Acciones',
      key: 'actions',
      render: (_: unknown, record: Delivery) => (
        <TableActions
          onView={() => setViewingDelivery(record)}
          onEdit={() => handleOpenEditModal(record)}
          onDelete={() => handleDeleteDelivery(record._id)}
          editTooltip="Editar entrega"
          deleteTooltip="Eliminar entrega"
          deleteTitle="¿Eliminar entrega?"
          deleteDescription="¿Estás seguro de que deseas eliminar esta entrega?"
        />
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Gestión de Entregas"
        subtitle="Administración logística de pedidos, franjas horarias y seguimiento de estados"
        extra={
          <CrudHeaderActions
            onRefresh={refetch}
            loading={loading}
            onCreate={handleOpenCreateModal}
            createLabel="Nueva Entrega"
          />
        }
      />

      <Card>
        <FilterBar
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          onSearch={handleSearch}
          searchPlaceholder="Buscar por dirección u observación..."
          searchWidth={270}
          onReset={handleResetFilters}
          hasActiveFilters={Boolean(
            appliedSearch || selectedStatus || selectedTimeRange || selectedCustomer
          )}
        >
          <Select
            placeholder="Filtrar por Cliente"
            allowClear
            showSearch
            optionFilterProp="label"
            style={{ width: 220 }}
            value={selectedCustomer}
            onChange={(val) => {
              setSelectedCustomer(val);
              setCurrentPage(1);
            }}
            options={customersList.map((c) => ({
              label: `${c.lastName}, ${c.name} (${c.idCard})`,
              value: c._id,
            }))}
          />

          <Select
            placeholder="Filtrar por Franja Horaria"
            allowClear
            style={{ width: 190 }}
            value={selectedTimeRange}
            onChange={(val) => {
              setSelectedTimeRange(val);
              setCurrentPage(1);
            }}
            options={TIME_RANGES.map((t) => ({ label: t, value: t }))}
          />

          <Select
            placeholder="Filtrar por Estado"
            allowClear
            style={{ width: 190 }}
            value={selectedStatus}
            onChange={(val) => {
              setSelectedStatus(val);
              setCurrentPage(1);
            }}
            options={DELIVERY_STATUSES.map((s) => ({ label: s, value: s }))}
          />
        </FilterBar>

        <DataTable<Delivery>
          columns={columns}
          dataSource={deliveries}
          loading={loading}
          paginationInfo={paginationInfo}
          currentPage={currentPage}
          pageSize={pageSize}
          entityLabel="entregas"
          onChange={handleTableChange}
        />
      </Card>

      <DeliveryFormModal
        open={isFormModalOpen}
        editingDelivery={editingDelivery}
        customersList={customersList}
        submitting={submitting}
        onCancel={handleCloseFormModal}
        onSubmit={handleFormSubmit}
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
