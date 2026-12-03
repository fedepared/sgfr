import React, { useEffect } from 'react';
import { Button, Card, Form, Input, InputNumber, Modal, Space } from 'antd';
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';
import type { CreateCustomerDTO, Customer } from '../../../interfaces';

export interface CustomerFormModalProps {
  open: boolean;
  editingCustomer: Customer | null;
  submitting: boolean;
  onCancel: () => void;
  onSubmit: (values: CreateCustomerDTO) => Promise<void>;
}

export const CustomerFormModal: React.FC<CustomerFormModalProps> = ({
  open,
  editingCustomer,
  submitting,
  onCancel,
  onSubmit,
}) => {
  const [form] = Form.useForm<CreateCustomerDTO>();

  useEffect(() => {
    if (!open) return;

    if (editingCustomer) {
      form.setFieldsValue({
        name: editingCustomer.name,
        lastName: editingCustomer.lastName,
        idCard: editingCustomer.idCard,
        addresses:
          editingCustomer.addresses && editingCustomer.addresses.length > 0
            ? editingCustomer.addresses
            : [{ street: '', zipCode: '' }],
      });
    } else {
      form.resetFields();
      form.setFieldsValue({
        addresses: [{ street: '', zipCode: '' }],
      });
    }
  }, [open, editingCustomer, form]);

  const handleClose = () => {
    form.resetFields();
    onCancel();
  };

  return (
    <Modal
      title={
        editingCustomer
          ? `Modificar Cliente: ${editingCustomer.name} ${editingCustomer.lastName}`
          : 'Registrar Nuevo Cliente'
      }
      open={open}
      onCancel={handleClose}
      footer={null}
      destroyOnHidden
      width={650}
    >
      <Form<CreateCustomerDTO>
        form={form}
        layout="vertical"
        onFinish={(values) => void onSubmit(values)}
      >
        <Space style={{ display: 'flex', width: '100%' }} align="start">
          <Form.Item
            name="name"
            label="Nombre"
            rules={[
              { required: true, message: 'El nombre es obligatorio' },
              { min: 2, message: 'Mínimo 2 caracteres' },
            ]}
            style={{ flex: 1 }}
          >
            <Input placeholder="Ej: Juan" />
          </Form.Item>

          <Form.Item
            name="lastName"
            label="Apellido"
            rules={[
              { required: true, message: 'El apellido es obligatorio' },
              { min: 2, message: 'Mínimo 2 caracteres' },
            ]}
            style={{ flex: 1 }}
          >
            <Input placeholder="Ej: Pérez" />
          </Form.Item>
        </Space>

        <Form.Item
          name="idCard"
          label="DNI o CUIT (sin guiones)"
          rules={[
            { required: true, message: 'El DNI o CUIT es obligatorio' },
            { type: 'number', min: 1000000, message: 'Documento numérico válido requerido' },
          ]}
        >
          <InputNumber placeholder="Ej: 30123456" style={{ width: '100%' }} />
        </Form.Item>

        <Card size="small" title="Domicilios de Entrega" style={{ marginBottom: 16 }}>
          <Form.List
            name="addresses"
            rules={[
              {
                validator: async (_, addresses) => {
                  if (!addresses || addresses.length < 1) {
                    return Promise.reject(new Error('Debes ingresar al menos una dirección.'));
                  }
                },
              },
            ]}
          >
            {(fields, { add, remove }, { errors }) => (
              <>
                {fields.map(({ key, name, ...restField }) => (
                  <Space
                    key={key}
                    style={{ display: 'flex', marginBottom: 8, alignItems: 'baseline' }}
                    wrap
                  >
                    <Form.Item
                      {...restField}
                      name={[name, 'street']}
                      rules={[{ required: true, message: 'Ingresa la calle y altura' }]}
                    >
                      <Input
                        placeholder="Calle y número (Ej: Belgrano 250)"
                        style={{ width: 220 }}
                      />
                    </Form.Item>

                    <Form.Item {...restField} name={[name, 'floor']}>
                      <InputNumber placeholder="Piso" style={{ width: 70 }} />
                    </Form.Item>

                    <Form.Item {...restField} name={[name, 'dept']}>
                      <Input placeholder="Dpto" style={{ width: 70 }} />
                    </Form.Item>

                    <Form.Item {...restField} name={[name, 'zipCode']}>
                      <Input placeholder="C.P." style={{ width: 85 }} />
                    </Form.Item>

                    {fields.length > 1 && (
                      <MinusCircleOutlined
                        style={{ color: '#ff4d4f' }}
                        onClick={() => remove(name)}
                      />
                    )}
                  </Space>
                ))}

                <Form.Item style={{ marginBottom: 0 }}>
                  <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                    Agregar otra dirección
                  </Button>
                  <Form.ErrorList errors={errors} />
                </Form.Item>
              </>
            )}
          </Form.List>
        </Card>

        <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
          <Space>
            <Button onClick={handleClose}>Cancelar</Button>
            <Button type="primary" htmlType="submit" loading={submitting}>
              {editingCustomer ? 'Guardar Cambios' : 'Registrar Cliente'}
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  );
};
