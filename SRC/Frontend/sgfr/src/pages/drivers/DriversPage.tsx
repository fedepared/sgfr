import React, { useMemo, useState } from 'react';
import { App, Button, Card, Select, Space, Tag, Tooltip } from 'antd';
import {
  IdcardOutlined,
  SafetyCertificateOutlined,
  UserAddOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import type { ColumnsType } from 'antd/es/table';
import {
  CrudHeaderActions,
  DataTable,
  FilterBar,
  PageHeader,
  TableActions,
} from '../../components/common';
import { driverService } from '../../services';
import { useAuth, useFetch, usePaginatedFetch } from '../../hooks';
import { ROLES } from '../../constants/roles.constant';
import { ROUTES } from '../../constants/routes.constant';
import { env } from '../../configs/env.config';
import { formatLicenseLabel, getErrorMessage } from '../../utils';
import type {
  CreateDriverDTO,
  Driver,
  DriverUser,
  LicenseType,
  UpdateDriverDTO,
} from '../../interfaces';
import { DriverDetailModal } from './components/DriverDetailModal';
import { DriverFormModal } from './components/DriverFormModal';

export const DriversPage: React.FC = () => {
  const [selectedLicenseType, setSelectedLicenseType] = useState<string | undefined>(undefined);

  const [isFormModalOpen, setIsFormModalOpen] = useState<boolean>(false);
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null);
  const [viewingDriver, setViewingDriver] = useState<Driver | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const { user } = useAuth();
  const navigate = useNavigate();
  const { message } = App.useApp();
  const isCoordinator = user?.role === ROLES.COORDINATOR;

  const { data: licenseTypesResponse } = useFetch<{ status: string; data: LicenseType[] }>(
    `${env.API_BASE_URL}/drivers/license-types`
  );
  const licenseTypes = useMemo(() => licenseTypesResponse?.data || [], [licenseTypesResponse]);

  const {
    items: drivers,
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
  } = usePaginatedFetch<Driver>({
    endpoint: '/drivers',
    filters: { licenseType: selectedLicenseType },
    errorMessage: 'Error al conectar con la base de datos de choferes.',
  });

  const handleResetFilters = () => {
    setSelectedLicenseType(undefined);
    resetSearch();
  };

  const handleOpenCreateModal = () => {
    setEditingDriver(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (driver: Driver) => {
    setEditingDriver(driver);
    setIsFormModalOpen(true);
  };

  const handleCloseFormModal = () => {
    setIsFormModalOpen(false);
    setEditingDriver(null);
  };

  const handleFormSubmit = async (values: CreateDriverDTO, createAccountEnabled: boolean) => {
    setSubmitting(true);
    try {
      if (editingDriver) {
        const updatePayload: UpdateDriverDTO = {
          name: values.name.trim(),
          lastName: values.lastName.trim(),
          idCard: Number(values.idCard),
          licenseType: values.licenseType,
        };
        await driverService.update(editingDriver._id, updatePayload);
        message.success(`Chofer ${values.name} ${values.lastName} actualizado exitosamente.`);
      } else {
        const createPayload: CreateDriverDTO = {
          name: values.name.trim(),
          lastName: values.lastName.trim(),
          idCard: Number(values.idCard),
          licenseType: values.licenseType,
          ...(createAccountEnabled && values.createAccount
            ? {
                createAccount: {
                  userName: values.createAccount.userName.trim(),
                  password: values.createAccount.password.trim(),
                },
              }
            : {}),
        };
        await driverService.create(createPayload);
        message.success(`Chofer ${values.name} ${values.lastName} registrado exitosamente.`);
      }

      handleCloseFormModal();
      void refetch();
    } catch (err: unknown) {
      message.error(getErrorMessage(err, 'Error al procesar la operación con el chofer.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteDriver = async (id: string, fullName: string) => {
    try {
      await driverService.delete(id);
      message.success(`Chofer ${fullName} eliminado con éxito.`);
      void refetch();
    } catch (err: unknown) {
      message.error(getErrorMessage(err, 'Error al eliminar el chofer.'));
    }
  };

  const columns: ColumnsType<Driver> = [
    {
      title: 'Chofer',
      key: 'fullName',
      render: (_: unknown, record: Driver) => (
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
      title: 'DNI / Documento',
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
      title: 'Tipo de Licencia',
      dataIndex: 'licenseType',
      key: 'licenseType',
      render: (license: LicenseType | string) => {
        if (typeof license === 'object' && license !== null) {
          return (
            <Tooltip title={license.description}>
              <Tag color="cyan">
                {license.licenseTypeLetter}
                {license.licenseTypeNumber}
              </Tag>
              <span style={{ fontSize: 13, color: '#595959' }}>{license.description}</span>
            </Tooltip>
          );
        }
        return <Tag>{license}</Tag>;
      },
    },
    {
      title: 'Usuario del Sistema',
      dataIndex: 'user',
      key: 'user',
      render: (userRecord: DriverUser | string | null | undefined, record: Driver) => {
        if (typeof userRecord === 'object' && userRecord !== null && userRecord.userName) {
          return (
            <Tag color="green" icon={<SafetyCertificateOutlined />}>
              {userRecord.userName}
            </Tag>
          );
        }
        return (
          <Space size="small">
            <Tag color="default">Sin Cuenta</Tag>
            {isCoordinator && (
              <Button
                type="link"
                size="small"
                icon={<UserAddOutlined />}
                style={{ padding: 0 }}
                onClick={() =>
                  navigate(`${ROUTES.REGISTER_DRIVER}?driverId=${record._id}`)
                }
              >
                Crear usuario
              </Button>
            )}
          </Space>
        );
      },
    },
    {
      title: 'Acciones',
      key: 'actions',
      render: (_: unknown, record: Driver) => {
        const fullName = `${record.name} ${record.lastName}`;
        return (
          <TableActions
            onView={() => setViewingDriver(record)}
            onEdit={() => handleOpenEditModal(record)}
            onDelete={() => handleDeleteDriver(record._id, fullName)}
            canEdit={isCoordinator}
            canDelete={isCoordinator}
            editTooltip="Editar chofer"
            deleteTooltip="Eliminar chofer"
            deleteTitle="¿Eliminar chofer?"
            deleteDescription={`¿Estás seguro de que deseas eliminar a ${fullName}?`}
          />
        );
      },
    },
  ];

  return (
    <div>
      <PageHeader
        title="Gestión de Choferes"
        subtitle="Administración del personal de reparto, licencias habilitantes y credenciales de acceso"
        extra={
          <Space wrap>
            {isCoordinator && (
              <Button
                icon={<UserAddOutlined />}
                onClick={() => navigate(ROUTES.REGISTER_DRIVER)}
              >
                Alta Usuario Chofer
              </Button>
            )}
            <CrudHeaderActions
              onRefresh={refetch}
              loading={loading}
              onCreate={handleOpenCreateModal}
              createLabel="Nuevo Chofer"
              canCreate={isCoordinator}
            />
          </Space>
        }
      />

      <Card>
        <FilterBar
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          onSearch={handleSearch}
          searchPlaceholder="Buscar por DNI, nombre o apellido..."
          searchWidth={280}
          onReset={handleResetFilters}
          hasActiveFilters={Boolean(appliedSearch || selectedLicenseType)}
        >
          <Select
            placeholder="Filtrar por Licencia"
            allowClear
            style={{ width: 220 }}
            value={selectedLicenseType}
            onChange={(val) => {
              setSelectedLicenseType(val);
              setCurrentPage(1);
            }}
            options={licenseTypes.map((l) => ({
              label: formatLicenseLabel(l),
              value: l._id,
            }))}
          />
        </FilterBar>

        <DataTable<Driver>
          columns={columns}
          dataSource={drivers}
          loading={loading}
          paginationInfo={paginationInfo}
          currentPage={currentPage}
          pageSize={pageSize}
          entityLabel="choferes"
          onChange={handleTableChange}
        />
      </Card>

      <DriverFormModal
        open={isFormModalOpen}
        editingDriver={editingDriver}
        licenseTypes={licenseTypes}
        submitting={submitting}
        onCancel={handleCloseFormModal}
        onSubmit={handleFormSubmit}
      />

      <DriverDetailModal
        driver={viewingDriver}
        onClose={() => setViewingDriver(null)}
      />
    </div>
  );
};
