import React, { useEffect, useState } from 'react';
import { Button, Divider, Form, Input, InputNumber, Modal, Select, Space, Switch } from 'antd';
import { UserOutlined } from '@ant-design/icons';
import { formatLicenseLabel } from '../../../utils';
import type { CreateDriverDTO, Driver, LicenseType } from '../../../interfaces';

export interface DriverFormModalProps {
  open: boolean;
  editingDriver: Driver | null;
  licenseTypes: LicenseType[];
  submitting: boolean;
  onCancel: () => void;
  onSubmit: (values: CreateDriverDTO, createAccountEnabled: boolean) => Promise<void>;
}

export const DriverFormModal: React.FC<DriverFormModalProps> = ({
  open,
  editingDriver,
  licenseTypes,
  submitting,
  onCancel,
  onSubmit,
}) => {
  const [form] = Form.useForm<CreateDriverDTO>();
  const [createAccountSwitch, setCreateAccountSwitch] = useState<boolean>(false);

  useEffect(() => {
    if (!open) return;

    if (editingDriver) {
      const licenseId =
        typeof editingDriver.licenseType === 'string'
          ? editingDriver.licenseType
          : editingDriver.licenseType._id;

      form.setFieldsValue({
        name: editingDriver.name,
        lastName: editingDriver.lastName,
        idCard: editingDriver.idCard,
        licenseType: licenseId,
      });
    } else {
      form.resetFields();
      if (licenseTypes.length > 0) {
        form.setFieldsValue({
          licenseType: licenseTypes[0]._id,
        });
      }
    }
  }, [open, editingDriver, licenseTypes, form]);

  const handleClose = () => {
    form.resetFields();
    setCreateAccountSwitch(false);
    onCancel();
  };

  return (
    <Modal
      title={
        editingDriver
          ? `Modificar Chofer: ${editingDriver.name} ${editingDriver.lastName}`
          : 'Registrar Nuevo Chofer'
      }
      open={open}
      onCancel={handleClose}
      afterClose={() => setCreateAccountSwitch(false)}
      footer={null}
      destroyOnHidden
    >
      <Form<CreateDriverDTO>
        form={form}
        layout="vertical"
        onFinish={(values) => void onSubmit(values, createAccountSwitch)}
      >
        <Form.Item
          name="name"
          label="Nombre"
          rules={[
            { required: true, message: 'El nombre es obligatorio' },
            { min: 2, message: 'Mínimo 2 caracteres' },
          ]}
        >
          <Input placeholder="Ej: Carlos" />
        </Form.Item>

        <Form.Item
          name="lastName"
          label="Apellido"
          rules={[
            { required: true, message: 'El apellido es obligatorio' },
            { min: 2, message: 'Mínimo 2 caracteres' },
          ]}
        >
          <Input placeholder="Ej: Gómez" />
        </Form.Item>

        <Form.Item
          name="idCard"
          label="DNI / Número de Documento"
          rules={[
            { required: true, message: 'El DNI es obligatorio' },
            { type: 'number', min: 1000000, message: 'DNI válido requerido' },
          ]}
        >
          <InputNumber placeholder="Ej: 38456123" style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item
          name="licenseType"
          label="Tipo de Licencia"
          rules={[{ required: true, message: 'El tipo de licencia es obligatorio' }]}
        >
          <Select
            placeholder="Seleccionar tipo de licencia"
            options={licenseTypes.map((l) => ({
              label: formatLicenseLabel(l),
              value: l._id,
            }))}
          />
        </Form.Item>

        {!editingDriver && (
          <>
            <Divider style={{ margin: '16px 0' }} />
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 16,
              }}
            >
              <div>
                <strong>Crear usuario de acceso al sistema</strong>
                <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                  Permite al chofer iniciar sesión con su propia cuenta
                </div>
              </div>
              <Switch checked={createAccountSwitch} onChange={setCreateAccountSwitch} />
            </div>

            {createAccountSwitch && (
              <div style={{ background: '#fafafa', padding: 12, borderRadius: 8, marginBottom: 16 }}>
                <Form.Item
                  name={['createAccount', 'userName']}
                  label="Nombre de Usuario"
                  rules={[{ required: createAccountSwitch, message: 'Ingresa un usuario' }]}
                >
                  <Input placeholder="Ej: cgomez" prefix={<UserOutlined />} />
                </Form.Item>

                <Form.Item
                  name={['createAccount', 'password']}
                  label="Contraseña"
                  rules={[
                    { required: createAccountSwitch, message: 'Ingresa una contraseña' },
                    { min: 6, message: 'Mínimo 6 caracteres' },
                  ]}
                >
                  <Input.Password placeholder="Mínimo 6 caracteres" />
                </Form.Item>
              </div>
            )}
          </>
        )}

        <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
          <Space>
            <Button onClick={handleClose}>Cancelar</Button>
            <Button type="primary" htmlType="submit" loading={submitting}>
              {editingDriver ? 'Guardar Cambios' : 'Registrar Chofer'}
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  );
};
