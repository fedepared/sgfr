import React, { useEffect } from 'react';
import { Button, Form, Input, InputNumber, Modal, Select, Space } from 'antd';
import { formatAddress } from '../../../utils';
import {
  DELIVERY_STATUSES,
  TIME_RANGES,
  type CreateDeliveryDTO,
  type Customer,
  type Delivery,
} from '../../../interfaces';

export interface DeliveryFormModalProps {
  open: boolean;
  editingDelivery: Delivery | null;
  customersList: Customer[];
  submitting: boolean;
  onCancel: () => void;
  onSubmit: (values: CreateDeliveryDTO) => Promise<void>;
}

export const DeliveryFormModal: React.FC<DeliveryFormModalProps> = ({
  open,
  editingDelivery,
  customersList,
  submitting,
  onCancel,
  onSubmit,
}) => {
  const [form] = Form.useForm<CreateDeliveryDTO>();

  useEffect(() => {
    if (!open) return;

    if (editingDelivery) {
      const customerId =
        typeof editingDelivery.customer === 'string'
          ? editingDelivery.customer
          : editingDelivery.customer._id;

      form.setFieldsValue({
        customer: customerId,
        address: editingDelivery.address,
        timeRange: editingDelivery.timeRange,
        status: editingDelivery.status,
        distance: editingDelivery.distance,
      });
    } else {
      form.resetFields();
      form.setFieldsValue({
        timeRange: '8:00 a 13:00',
        status: 'Creado',
        distance: 5,
      });
    }
  }, [open, editingDelivery, form]);

  const handleClose = () => {
    form.resetFields();
    onCancel();
  };

  const handleCustomerChange = (customerId: string) => {
    const selected = customersList.find((c) => c._id === customerId);
    if (selected && selected.addresses && selected.addresses.length > 0) {
      form.setFieldValue('address', formatAddress(selected.addresses[0], true));
    }
  };

  return (
    <Modal
      title={editingDelivery ? 'Modificar Entrega' : 'Registrar Nueva Entrega'}
      open={open}
      onCancel={handleClose}
      footer={null}
      destroyOnClose
    >
      <Form<CreateDeliveryDTO>
        form={form}
        layout="vertical"
        onFinish={(values) => void onSubmit(values)}
      >
        {!editingDelivery && (
          <Form.Item
            name="customer"
            label="Cliente Destinatario"
            rules={[{ required: true, message: 'Selecciona un cliente' }]}
          >
            <Select
              showSearch
              placeholder="Buscar cliente por apellido o nombre..."
              optionFilterProp="label"
              onChange={handleCustomerChange}
              options={customersList.map((c) => ({
                label: `${c.lastName}, ${c.name} (DNI: ${c.idCard})`,
                value: c._id,
              }))}
            />
          </Form.Item>
        )}

        <Form.Item
          name="address"
          label="Dirección de Destino"
          rules={[
            { required: true, message: 'La dirección es obligatoria' },
            { min: 5, message: 'Mínimo 5 caracteres' },
          ]}
        >
          <Input placeholder="Ej: Av. San Martín 1234, Piso 2 A" />
        </Form.Item>

        <Form.Item
          name="timeRange"
          label="Franja Horaria"
          rules={[{ required: true, message: 'Selecciona una franja horaria' }]}
        >
          <Select
            options={TIME_RANGES.map((t) => ({
              label: t,
              value: t,
            }))}
          />
        </Form.Item>

        <Form.Item
          name="distance"
          label="Distancia Estimada (km)"
          rules={[
            { required: true, message: 'La distancia es obligatoria' },
            { type: 'number', min: 0.1, message: 'Debe ser mayor a 0' },
          ]}
        >
          <InputNumber min={0.1} max={5000} step={0.5} style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item
          name="status"
          label="Estado Inicial"
          rules={[{ required: true, message: 'Selecciona un estado' }]}
        >
          <Select
            options={DELIVERY_STATUSES.map((s) => ({
              label: s,
              value: s,
            }))}
          />
        </Form.Item>

        <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
          <Space>
            <Button onClick={handleClose}>Cancelar</Button>
            <Button type="primary" htmlType="submit" loading={submitting}>
              {editingDelivery ? 'Guardar Cambios' : 'Registrar Entrega'}
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  );
};
