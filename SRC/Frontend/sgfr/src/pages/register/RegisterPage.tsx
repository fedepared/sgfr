import React, { useMemo, useState } from 'react';
import {
  Alert,
  App,
  Button,
  Card,
  Divider,
  Form,
  Input,
  InputNumber,
  Radio,
  Select,
  Space,
  Tag,
} from 'antd';
import {
  ArrowLeftOutlined,
  IdcardOutlined,
  LockOutlined,
  UserAddOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../../components/common';
import { env } from '../../configs/env.config';
import { ROUTES } from '../../constants/routes.constant';
import { useFetch } from '../../hooks';
import { authService } from '../../services';
import { formatDriverName, formatLicenseLabel, getErrorMessage } from '../../utils';
import type {
  Driver,
  LicenseType,
  PaginatedResponse,
  RegisterDriverUserPayload,
} from '../../interfaces';

type CreationMode = 'existing' | 'new';

interface DriverUserFormValues {
  mode: CreationMode;
  driverId?: string;
  userName: string;
  password: string;
  confirmPassword: string;
  name?: string;
  lastName?: string;
  idCard?: number;
  licenseType?: string;
}

export const RegisterPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialDriverId = searchParams.get('driverId') || undefined;

  const [form] = Form.useForm<DriverUserFormValues>();
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const navigate = useNavigate();
  const { message } = App.useApp();

  const selectedMode =
    Form.useWatch('mode', form) ?? (initialDriverId ? 'existing' : 'new');

  const { data: licenseTypesResponse, loading: loadingLicenses } = useFetch<{
    status: string;
    data: LicenseType[];
  }>(`${env.API_BASE_URL}/drivers/license-types`);

  const { data: driversResponse, loading: loadingDrivers } = useFetch<
    PaginatedResponse<Driver>
  >(`${env.API_BASE_URL}/drivers?limit=100`);

  const licenseTypes = useMemo(
    () => licenseTypesResponse?.data || [],
    [licenseTypesResponse]
  );

  const driversWithoutAccount = useMemo(() => {
    const allDrivers = driversResponse?.data || [];
    return allDrivers.filter((d) => !d.user);
  }, [driversResponse]);

  const handleSubmit = async (values: DriverUserFormValues) => {
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const payload: RegisterDriverUserPayload =
        values.mode === 'existing'
          ? {
              userName: values.userName.trim(),
              password: values.password,
              roleName: 'chofer',
              driverId: values.driverId,
            }
          : {
              userName: values.userName.trim(),
              password: values.password,
              roleName: 'chofer',
              driverProfile: {
                name: values.name!.trim(),
                lastName: values.lastName!.trim(),
                idCard: Number(values.idCard),
                licenseType: values.licenseType!,
              },
            };

      await authService.registerDriverUser(payload);
      message.success(`Usuario chofer "${values.userName.trim()}" dado de alta exitosamente.`);
      navigate(ROUTES.DRIVERS);
    } catch (err: unknown) {
      setErrorMsg(getErrorMessage(err, 'No se pudo dar de alta el usuario chofer.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Alta de Usuario Chofer"
        subtitle="Creación de credenciales de acceso al sistema exclusivas para personal de reparto"
        extra={
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(ROUTES.DRIVERS)}>
            Volver a Choferes
          </Button>
        }
      />

      <Card style={{ maxWidth: 640 }}>
        <div style={{ marginBottom: 16 }}>
          <Space>
            <span>Rol a asignar:</span>
            <Tag color="blue">Chofer</Tag>
          </Space>
        </div>

        {errorMsg && (
          <Alert
            type="error"
            showIcon
            title={errorMsg}
            closable={{
              closeIcon: true,
              onClose: () => setErrorMsg(null),
              'aria-label': 'close',
            }}
            style={{ marginBottom: 20 }}
          />
        )}

        <Form<DriverUserFormValues>
          form={form}
          layout="vertical"
          initialValues={{
            mode: initialDriverId ? 'existing' : 'new',
            driverId: initialDriverId,
          }}
          onFinish={(values) => void handleSubmit(values)}
          autoComplete="off"
        >
          <Form.Item name="mode" label="Modalidad de Alta">
            <Radio.Group buttonStyle="solid" style={{ display: 'flex', width: '100%' }}>
              <Radio.Button value="new" style={{ flex: 1, textAlign: 'center' }}>
                Nuevo Chofer + Usuario
              </Radio.Button>
              <Radio.Button value="existing" style={{ flex: 1, textAlign: 'center' }}>
                Chofer Existente sin Cuenta ({driversWithoutAccount.length})
              </Radio.Button>
            </Radio.Group>
          </Form.Item>

          {selectedMode === 'existing' ? (
            <Form.Item
              name="driverId"
              label="Seleccionar Chofer (sin usuario vinculado)"
              rules={[{ required: true, message: 'Selecciona el chofer al que deseas crearle usuario' }]}
            >
              <Select
                showSearch
                loading={loadingDrivers}
                placeholder={
                  driversWithoutAccount.length > 0
                    ? 'Buscar chofer por apellido, nombre o DNI...'
                    : 'Todos los choferes actuales ya poseen cuenta'
                }
                optionFilterProp="label"
                options={driversWithoutAccount.map((d) => ({
                  label: `${formatDriverName(d)} (DNI: ${d.idCard}) — Lic. ${formatLicenseLabel(d.licenseType)}`,
                  value: d._id,
                }))}
              />
            </Form.Item>
          ) : (
            <>
              <Divider style={{ margin: '8px 0 16px' }}>Datos Personales y Licencia</Divider>

              <Space style={{ display: 'flex', width: '100%' }} align="start">
                <Form.Item
                  name="name"
                  label="Nombre"
                  rules={[
                    { required: true, message: 'Ingresa el nombre del chofer' },
                    { min: 2, message: 'Mínimo 2 caracteres' },
                  ]}
                  style={{ flex: 1 }}
                >
                  <Input placeholder="Ej: Martín" />
                </Form.Item>

                <Form.Item
                  name="lastName"
                  label="Apellido"
                  rules={[
                    { required: true, message: 'Ingresa el apellido del chofer' },
                    { min: 2, message: 'Mínimo 2 caracteres' },
                  ]}
                  style={{ flex: 1 }}
                >
                  <Input placeholder="Ej: Pereyra" />
                </Form.Item>
              </Space>

              <Space style={{ display: 'flex', width: '100%' }} align="start">
                <Form.Item
                  name="idCard"
                  label="DNI / Documento"
                  rules={[
                    { required: true, message: 'Ingresa el DNI' },
                    { type: 'number', min: 1000000, message: 'DNI numérico válido requerido' },
                  ]}
                  style={{ width: 220 }}
                >
                  <InputNumber
                    prefix={<IdcardOutlined />}
                    placeholder="Ej: 39111222"
                    style={{ width: '100%' }}
                  />
                </Form.Item>

                <Form.Item
                  name="licenseType"
                  label="Tipo de Licencia Habilitante"
                  rules={[{ required: true, message: 'Selecciona el tipo de licencia' }]}
                  style={{ flex: 1 }}
                >
                  <Select
                    loading={loadingLicenses}
                    placeholder="Seleccionar categoría..."
                    options={licenseTypes.map((lic) => ({
                      label: formatLicenseLabel(lic),
                      value: lic._id,
                    }))}
                  />
                </Form.Item>
              </Space>
            </>
          )}

          <Divider style={{ margin: '8px 0 16px' }}>Credenciales de Acceso (Rol Chofer)</Divider>

          <Form.Item
            name="userName"
            label="Nombre de Usuario"
            rules={[
              { required: true, message: 'Ingresa un nombre de usuario' },
              { min: 3, message: 'Mínimo 3 caracteres' },
            ]}
          >
            <Input prefix={<UserOutlined />} placeholder="Ej: chofer_martin" />
          </Form.Item>

          <Space style={{ display: 'flex', width: '100%' }} align="start">
            <Form.Item
              name="password"
              label="Contraseña"
              rules={[
                { required: true, message: 'Ingresa una contraseña' },
                { min: 6, message: 'Mínimo 6 caracteres' },
              ]}
              style={{ flex: 1 }}
            >
              <Input.Password prefix={<LockOutlined />} placeholder="Mínimo 6 caracteres" />
            </Form.Item>

            <Form.Item
              name="confirmPassword"
              label="Confirmar Contraseña"
              dependencies={['password']}
              style={{ flex: 1 }}
              rules={[
                { required: true, message: 'Confirma la contraseña' },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('password') === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error('Las contraseñas no coinciden'));
                  },
                }),
              ]}
            >
              <Input.Password prefix={<LockOutlined />} placeholder="Repetir contraseña" />
            </Form.Item>
          </Space>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => navigate(ROUTES.DRIVERS)}>Cancelar</Button>
              <Button
                type="primary"
                htmlType="submit"
                icon={<UserAddOutlined />}
                loading={submitting}
              >
                Dar de Alta Usuario Chofer
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};
