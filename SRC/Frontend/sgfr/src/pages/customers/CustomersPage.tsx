import React, { useState } from 'react';
import { App, Card, Space, Tag, Tooltip } from 'antd';
import { HomeOutlined, IdcardOutlined, UserOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import {
  CrudHeaderActions,
  DataTable,
  FilterBar,
  PageHeader,
  TableActions,
} from '../../components/common';
import { customerService } from '../../services';
import { usePaginatedFetch } from '../../hooks';
import { formatAddress, getErrorMessage } from '../../utils';
import type { CreateCustomerDTO, Customer, UpdateCustomerDTO } from '../../interfaces';
import { CustomerDetailModal } from './components/CustomerDetailModal';
import { CustomerFormModal } from './components/CustomerFormModal';

export const CustomersPage: React.FC = () => {
  const [isFormModalOpen, setIsFormModalOpen] = useState<boolean>(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [viewingCustomer, setViewingCustomer] = useState<Customer | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const { message } = App.useApp();

  const {
    items: customers,
    pagination: paginationInfo,
    loading,
    refetch,
    currentPage,
    pageSize,
    searchTerm,
    appliedSearch,
    setSearchTerm,
    handleSearch,
    resetSearch,
    handleTableChange,
  } = usePaginatedFetch<Customer>({
    endpoint: '/customers',
    errorMessage: 'Error al conectar con la base de datos de clientes.',
  });

  const handleOpenCreateModal = () => {
    setEditingCustomer(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (customer: Customer) => {
    setEditingCustomer(customer);
    setIsFormModalOpen(true);
  };

  const handleCloseFormModal = () => {
    setIsFormModalOpen(false);
    setEditingCustomer(null);
  };

  const handleFormSubmit = async (values: CreateCustomerDTO) => {
    setSubmitting(true);
    try {
      const payload = {
        name: values.name.trim(),
        lastName: values.lastName.trim(),
        idCard: Number(values.idCard),
        addresses: (values.addresses || []).map((addr) => ({
          street: addr.street.trim(),
          zipCode: addr.zipCode?.trim(),
          floor: addr.floor ? Number(addr.floor) : undefined,
          dept: addr.dept?.trim(),
        })),
      };

      if (editingCustomer) {
        await customerService.update(editingCustomer._id, payload as UpdateCustomerDTO);
        message.success(`Cliente ${payload.name} ${payload.lastName} actualizado exitosamente.`);
      } else {
        await customerService.create(payload);
        message.success(`Cliente ${payload.name} ${payload.lastName} registrado exitosamente.`);
      }

      handleCloseFormModal();
      void refetch();
    } catch (err: unknown) {
      message.error(getErrorMessage(err, 'Error al procesar el cliente.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCustomer = async (id: string, fullName: string) => {
    try {
      await customerService.delete(id);
      message.success(`Cliente ${fullName} eliminado con éxito.`);
      void refetch();
    } catch (err: unknown) {
      message.error(getErrorMessage(err, 'Error al eliminar el cliente.'));
    }
  };

  const columns: ColumnsType<Customer> = [
    {
      title: 'Cliente',
      key: 'fullName',
      render: (_: unknown, record: Customer) => (
        <Space>
          <UserOutlined style={{ color: '#1677ff' }} />
          <strong>
            {record.lastName}, {record.name}
          </strong>
        </Space>
      ),
      sorter: (a, b) => a.lastName.localeCompare(b.lastName),
    },
    {
      title: 'DNI / CUIT',
      dataIndex: 'idCard',
      key: 'idCard',
      render: (idCard: number) => (
        <Space orientation="horizontal" size="small">
          <IdcardOutlined style={{ color: '#595959' }} />
          <span>{idCard?.toLocaleString()}</span>
        </Space>
      ),
    },
    {
      title: 'Dirección Principal',
      key: 'mainAddress',
      render: (_: unknown, record: Customer) => {
        if (!record.addresses || record.addresses.length === 0) {
          return <Tag color="default">Sin dirección</Tag>;
        }
        const first = record.addresses[0];
        return (
          <Tooltip title={record.addresses.map((a) => a.street).join(' | ')}>
            <Space orientation="horizontal" size="small">
              <HomeOutlined style={{ color: '#1677ff' }} />
              <span>{formatAddress(first)}</span>
              {record.addresses.length > 1 && (
                <Tag color="blue">+{record.addresses.length - 1}</Tag>
              )}
            </Space>
          </Tooltip>
        );
      },
    },
    {
      title: 'Acciones',
      key: 'actions',
      render: (_: unknown, record: Customer) => {
        const fullName = `${record.name} ${record.lastName}`;
        return (
          <TableActions
            onView={() => setViewingCustomer(record)}
            onEdit={() => handleOpenEditModal(record)}
            onDelete={() => handleDeleteCustomer(record._id, fullName)}
            editTooltip="Editar cliente"
            deleteTooltip="Eliminar cliente"
            deleteTitle="¿Eliminar cliente?"
            deleteDescription={`¿Estás seguro de que deseas eliminar a ${fullName}?`}
          />
        );
      },
    },
  ];

  return (
    <div>
      <PageHeader
        title="Gestión de Clientes"
        subtitle="Administración del padrón de destinatarios, domicilios de entrega e identificadores"
        extra={
          <CrudHeaderActions
            onRefresh={refetch}
            loading={loading}
            onCreate={handleOpenCreateModal}
            createLabel="Nuevo Cliente"
          />
        }
      />

      <Card>
        <FilterBar
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          onSearch={handleSearch}
          searchPlaceholder="Buscar por DNI/CUIT, nombre o apellido..."
          searchWidth={300}
          onReset={resetSearch}
          hasActiveFilters={Boolean(appliedSearch)}
          resetLabel="Limpiar Búsqueda"
        />

        <DataTable<Customer>
          columns={columns}
          dataSource={customers}
          loading={loading}
          paginationInfo={paginationInfo}
          currentPage={currentPage}
          pageSize={pageSize}
          entityLabel="clientes"
          onChange={handleTableChange}
        />
      </Card>

      <CustomerFormModal
        open={isFormModalOpen}
        editingCustomer={editingCustomer}
        submitting={submitting}
        onCancel={handleCloseFormModal}
        onSubmit={handleFormSubmit}
      />

      <CustomerDetailModal
        customer={viewingCustomer}
        onClose={() => setViewingCustomer(null)}
      />
    </div>
  );
};
