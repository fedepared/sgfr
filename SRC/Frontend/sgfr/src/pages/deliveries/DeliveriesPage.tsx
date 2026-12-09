import React, { useMemo, useState } from 'react';
import { App, Card, Select, Space, Tag, Tooltip } from 'antd';
import { ClockCircleOutlined, UserOutlined } from '@ant-design/icons';
import type { TableProps } from 'antd';
import type { ColumnsType, SorterResult } from 'antd/es/table/interface';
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
import {
  formatCustomerName,
  formatDate,
  formatDriverName,
  formatVehicleLabel,
  getErrorMessage,
} from '../../utils';
import {
  DELIVERY_STATUSES,
  TIME_RANGES,
  type CreateDeliveryDTO,
  type Customer,
  type Delivery,
  type DeliveryRoadMapSummary,
  type DeliveryStatus,
  type PaginatedResponse,
  type RoadMap,
  type UpdateDeliveryDTO,
} from '../../interfaces';
import { DeliveryDetailModal } from './components/DeliveryDetailModal';
import { DeliveryFormModal } from './components/DeliveryFormModal';
import { DeliveryRoadMapGroupHeader } from './components/DeliveryRoadMapGroupHeader';
import { DeliveryStatusTag } from './components/DeliveryStatusTag';

const UNASSIGNED_GROUP_ID = '__UNASSIGNED__';

type DeliveryTableRow =
  | {
      kind: 'group';
      key: string;
      groupId: string;
      roadMap: DeliveryRoadMapSummary | null;
      deliveriesCount: number;
      deliveredCount: number;
      failedCount: number;
    }
  | {
      kind: 'delivery';
      key: string;
      delivery: Delivery;
    };

export const DeliveriesPage: React.FC = () => {
  const [selectedStatus, setSelectedStatus] = useState<string | undefined>(undefined);
  const [selectedTimeRange, setSelectedTimeRange] = useState<string | undefined>(undefined);
  const [selectedCustomer, setSelectedCustomer] = useState<string | undefined>(undefined);
  const [selectedRoadMap, setSelectedRoadMap] = useState<string | undefined>(undefined);

  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [distanceSortOrder, setDistanceSortOrder] = useState<'ascend' | 'descend' | null>(null);

  const [isFormModalOpen, setIsFormModalOpen] = useState<boolean>(false);
  const [editingDelivery, setEditingDelivery] = useState<Delivery | null>(null);
  const [viewingDelivery, setViewingDelivery] = useState<Delivery | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [addingObservation, setAddingObservation] = useState<boolean>(false);

  const { message } = App.useApp();

  const { data: customersResponse } = useFetch<PaginatedResponse<Customer>>(
    `${env.API_BASE_URL}/customers?limit=100`
  );
  const { data: roadMapsResponse } = useFetch<PaginatedResponse<RoadMap>>(
    `${env.API_BASE_URL}/roadmaps?limit=100`
  );

  const customersList = useMemo(() => customersResponse?.data || [], [customersResponse]);
  const roadMapsList = useMemo(() => roadMapsResponse?.data || [], [roadMapsResponse]);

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
      roadMap: selectedRoadMap,
    },
    errorMessage: 'Error al conectar con la base de datos de entregas.',
  });

  const groupedRows = useMemo<DeliveryTableRow[]>(() => {
    if (deliveries.length === 0) return [];

    const groupsMap = new Map<
      string,
      { roadMap: DeliveryRoadMapSummary | null; items: Delivery[] }
    >();

    for (const delivery of deliveries) {
      const groupId = delivery.roadMap?._id ? String(delivery.roadMap._id) : UNASSIGNED_GROUP_ID;
      const existing = groupsMap.get(groupId);
      if (existing) {
        existing.items.push(delivery);
      } else {
        groupsMap.set(groupId, {
          roadMap: delivery.roadMap ?? null,
          items: [delivery],
        });
      }
    }

    // Ordenamos los grupos: primero hojas de ruta (respetando orden de aparición por fecha) y al final sin asignar
    const orderedEntries = Array.from(groupsMap.entries()).sort(([idA], [idB]) => {
      if (idA === UNASSIGNED_GROUP_ID) return 1;
      if (idB === UNASSIGNED_GROUP_ID) return -1;
      return 0;
    });

    const rows: DeliveryTableRow[] = [];

    for (const [groupId, group] of orderedEntries) {
      const sortedItems = distanceSortOrder
        ? [...group.items].sort((a, b) =>
            distanceSortOrder === 'ascend' ? a.distance - b.distance : b.distance - a.distance
          )
        : group.items;

      const deliveredCount = sortedItems.filter((d) => d.status === 'Entregado').length;
      const failedCount = sortedItems.filter((d) => d.status === 'Fallo en la entrega').length;

      rows.push({
        kind: 'group',
        key: `group-${groupId}`,
        groupId,
        roadMap: group.roadMap,
        deliveriesCount: sortedItems.length,
        deliveredCount,
        failedCount,
      });

      if (!collapsedGroups[groupId]) {
        for (const item of sortedItems) {
          rows.push({
            kind: 'delivery',
            key: item._id,
            delivery: item,
          });
        }
      }
    }

    return rows;
  }, [deliveries, collapsedGroups, distanceSortOrder]);

  const toggleGroupCollapse = (groupId: string) => {
    setCollapsedGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  const handleSortChange: TableProps<DeliveryTableRow>['onChange'] = (_pagination, _filters, sorter) => {
    const singleSorter = (Array.isArray(sorter) ? sorter[0] : sorter) as SorterResult<DeliveryTableRow>;
    if (singleSorter?.columnKey === 'distance') {
      setDistanceSortOrder(singleSorter.order ?? null);
    } else {
      setDistanceSortOrder(null);
    }
  };

  const handleResetFilters = () => {
    setSelectedStatus(undefined);
    setSelectedTimeRange(undefined);
    setSelectedCustomer(undefined);
    setSelectedRoadMap(undefined);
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

  const hiddenGroupCell = (record: DeliveryTableRow) =>
    record.kind === 'group' ? { colSpan: 0 } : {};

  const columns: ColumnsType<DeliveryTableRow> = [
    {
      title: 'Cliente',
      key: 'customer',
      onCell: (record) => (record.kind === 'group' ? { colSpan: 6 } : {}),
      render: (_: unknown, record: DeliveryTableRow) => {
        if (record.kind === 'group') {
          return (
            <DeliveryRoadMapGroupHeader
              roadMap={record.roadMap}
              collapsed={Boolean(collapsedGroups[record.groupId])}
              deliveriesCount={record.deliveriesCount}
              deliveredCount={record.deliveredCount}
              failedCount={record.failedCount}
            />
          );
        }

        return (
          <Space style={{ paddingLeft: 12 }}>
            <UserOutlined style={{ color: '#1677ff' }} />
            <strong>{formatCustomerName(record.delivery.customer)}</strong>
          </Space>
        );
      },
    },
    {
      title: 'Dirección de Destino',
      key: 'address',
      onCell: hiddenGroupCell,
      render: (_: unknown, record: DeliveryTableRow) => {
        if (record.kind === 'group') return null;
        return (
          <Tooltip title={record.delivery.address}>
            <span
              style={{
                maxWidth: 260,
                display: 'inline-block',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {record.delivery.address}
            </span>
          </Tooltip>
        );
      },
    },
    {
      title: 'Franja Horaria',
      key: 'timeRange',
      onCell: hiddenGroupCell,
      render: (_: unknown, record: DeliveryTableRow) => {
        if (record.kind === 'group') return null;
        return (
          <Tag icon={<ClockCircleOutlined />} color="purple">
            {record.delivery.timeRange}
          </Tag>
        );
      },
    },
    {
      title: 'Distancia',
      key: 'distance',
      sorter: true,
      sortOrder: distanceSortOrder,
      onCell: hiddenGroupCell,
      render: (_: unknown, record: DeliveryTableRow) => {
        if (record.kind === 'group') return null;
        return `${record.delivery.distance} km`;
      },
    },
    {
      title: 'Estado',
      key: 'status',
      onCell: hiddenGroupCell,
      render: (_: unknown, record: DeliveryTableRow) => {
        if (record.kind === 'group') return null;
        return (
          <Select
            size="small"
            value={record.delivery.status}
            onChange={(val) => void handleQuickStatusChange(record.delivery, val)}
            style={{ width: 165 }}
            options={DELIVERY_STATUSES.map((s) => ({
              label: <DeliveryStatusTag status={s} />,
              value: s,
            }))}
          />
        );
      },
    },
    {
      title: 'Acciones',
      key: 'actions',
      onCell: hiddenGroupCell,
      render: (_: unknown, record: DeliveryTableRow) => {
        if (record.kind === 'group') return null;
        return (
          <TableActions
            onView={() => setViewingDelivery(record.delivery)}
            onEdit={() => handleOpenEditModal(record.delivery)}
            onDelete={() => handleDeleteDelivery(record.delivery._id)}
            editTooltip="Editar entrega"
            deleteTooltip="Eliminar entrega"
            deleteTitle="¿Eliminar entrega?"
            deleteDescription="¿Estás seguro de que deseas eliminar esta entrega?"
          />
        );
      },
    },
  ];

  const hasActiveFilters = Boolean(
    appliedSearch || selectedStatus || selectedTimeRange || selectedCustomer || selectedRoadMap
  );

  return (
    <div>
      <PageHeader
        title="Gestión de Entregas"
        subtitle="Administración logística de pedidos agrupados por hoja de ruta, franjas horarias y estados"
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
          searchWidth={250}
          onReset={handleResetFilters}
          hasActiveFilters={hasActiveFilters}
        >
          <Select
            placeholder="Filtrar por Hoja de Ruta"
            allowClear
            showSearch
            optionFilterProp="label"
            style={{ width: 250 }}
            value={selectedRoadMap}
            onChange={(val) => {
              setSelectedRoadMap(val);
              setCurrentPage(1);
            }}
            options={[
              {
                label: '📦 Sin hoja de ruta asignada',
                value: 'unassigned',
              },
              ...roadMapsList.map((rm) => ({
                label: `${formatDate(rm.date)} — ${formatVehicleLabel(rm.vehicle)} · ${formatDriverName(rm.driver)}`,
                value: rm._id,
              })),
            ]}
          />

          <Select
            placeholder="Filtrar por Cliente"
            allowClear
            showSearch
            optionFilterProp="label"
            style={{ width: 210 }}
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
            placeholder="Franja Horaria"
            allowClear
            style={{ width: 165 }}
            value={selectedTimeRange}
            onChange={(val) => {
              setSelectedTimeRange(val);
              setCurrentPage(1);
            }}
            options={TIME_RANGES.map((t) => ({ label: t, value: t }))}
          />

          <Select
            placeholder="Estado"
            allowClear
            style={{ width: 170 }}
            value={selectedStatus}
            onChange={(val) => {
              setSelectedStatus(val);
              setCurrentPage(1);
            }}
            options={DELIVERY_STATUSES.map((s) => ({ label: s, value: s }))}
          />
        </FilterBar>

        <DataTable<DeliveryTableRow>
          rowKey="key"
          columns={columns}
          dataSource={groupedRows}
          loading={loading}
          paginationInfo={paginationInfo}
          currentPage={currentPage}
          pageSize={pageSize}
          entityLabel="entregas"
          onChange={handleTableChange}
          onTableChange={handleSortChange}
          onRow={(record) => {
            if (record.kind === 'group') {
              return {
                onClick: () => toggleGroupCollapse(record.groupId),
                style: {
                  background: record.roadMap ? '#f0f5ff' : '#fafafa',
                  cursor: 'pointer',
                },
              };
            }
            return {};
          }}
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
