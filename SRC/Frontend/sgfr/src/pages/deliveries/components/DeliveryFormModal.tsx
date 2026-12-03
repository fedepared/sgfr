import React, { useEffect, useMemo, useState } from 'react';
import { Button, Form, Input, InputNumber, Modal, Select, Space } from 'antd';
import { formatAddress } from '../../../utils';
import {
  DELIVERY_STATUSES,
  TIME_RANGES,
  type CreateDeliveryDTO,
  type Customer,
  type Delivery,
} from '../../../interfaces';

const CUSTOM_ADDRESS_VALUE = '__CUSTOM_ADDRESS__';

export interface DeliveryFormModalProps {
  open: boolean;
  editingDelivery: Delivery | null;
  customersList: Customer[];
  submitting: boolean;
  onCancel: () => void;
  onSubmit: (values: CreateDeliveryDTO) => Promise<void>;
}

const getFormattedCustomerAddresses = (customer?: Customer): string[] => {
  if (!customer?.addresses?.length) return [];
  return Array.from(new Set(customer.addresses.map((addr) => formatAddress(addr, true))));
};

export const DeliveryFormModal: React.FC<DeliveryFormModalProps> = ({
  open,
  editingDelivery,
  customersList,
  submitting,
  onCancel,
  onSubmit,
}) => {
  const [form] = Form.useForm<CreateDeliveryDTO>();
  const [addressModeOverride, setAddressModeOverride] = useState<'select' | 'custom' | null>(null);

  const selectedCustomerId = Form.useWatch('customer', form);

  const selectedCustomer = useMemo<Customer | undefined>(() => {
    if (editingDelivery) {
      const editingCustomerId =
        typeof editingDelivery.customer === 'string'
          ? editingDelivery.customer
          : editingDelivery.customer._id;

      const fromList = customersList.find((c) => c._id === editingCustomerId);
      if (fromList) return fromList;
      return typeof editingDelivery.customer === 'string' ? undefined : editingDelivery.customer;
    }

    if (!selectedCustomerId) return undefined;
    return customersList.find((c) => c._id === selectedCustomerId);
  }, [editingDelivery, selectedCustomerId, customersList]);

  const customerAddresses = useMemo(
    () => getFormattedCustomerAddresses(selectedCustomer),
    [selectedCustomer]
  );

  const useCustomAddress = useMemo(() => {
    if (addressModeOverride === 'custom') return true;
    if (addressModeOverride === 'select') return false;
    if (customerAddresses.length === 0) return true;
    if (editingDelivery) {
      return !customerAddresses.includes(editingDelivery.address);
    }
    return false;
  }, [addressModeOverride, customerAddresses, editingDelivery]);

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
    setAddressModeOverride(null);
    form.resetFields();
    onCancel();
  };

  const handleCustomerChange = (customerId: string) => {
    const selected = customersList.find((c) => c._id === customerId);
    const addresses = getFormattedCustomerAddresses(selected);

    setAddressModeOverride(null);

    if (addresses.length === 1) {
      form.setFieldValue('address', addresses[0]);
    } else {
      form.setFieldValue('address', undefined);
    }
  };

  const handleAddressSelectChange = (value: string) => {
    if (value === CUSTOM_ADDRESS_VALUE) {
      setAddressModeOverride('custom');
      form.setFieldValue('address', undefined);
      return;
    }
    form.setFieldValue('address', value);
  };

  const handleSwitchToRegisteredAddresses = () => {
    setAddressModeOverride('select');
    form.setFieldValue(
      'address',
      customerAddresses.length === 1 ? customerAddresses[0] : undefined
    );
  };

  const showAddressSelector = customerAddresses.length > 0 && !useCustomAddress;

  return (
    <Modal
      title={editingDelivery ? 'Modificar Entrega' : 'Registrar Nueva Entrega'}
      open={open}
      onCancel={handleClose}
      afterClose={() => setAddressModeOverride(null)}
      footer={null}
      destroyOnHidden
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
            ...(showAddressSelector ? [] : [{ min: 5, message: 'Mínimo 5 caracteres' }]),
          ]}
          extra={
            showAddressSelector && customerAddresses.length > 1 ? (
              `Este cliente tiene ${customerAddresses.length} direcciones registradas.`
            ) : useCustomAddress && customerAddresses.length > 0 ? (
              <Button
                type="link"
                size="small"
                onClick={handleSwitchToRegisteredAddresses}
                style={{ padding: 0 }}
              >
                Elegir una dirección registrada del cliente ({customerAddresses.length})
              </Button>
            ) : undefined
          }
        >
          {showAddressSelector ? (
            <Select
              placeholder={
                customerAddresses.length > 1
                  ? `Seleccioná una de las ${customerAddresses.length} direcciones del cliente...`
                  : 'Seleccionar dirección...'
              }
              onChange={handleAddressSelectChange}
              options={[
                ...customerAddresses.map((addr) => ({
                  label: addr,
                  value: addr,
                })),
                {
                  label: '+ Ingresar otra dirección manualmente...',
                  value: CUSTOM_ADDRESS_VALUE,
                },
              ]}
            />
          ) : (
            <Input
              placeholder={
                selectedCustomer
                  ? 'Ej: Av. San Martín 1234, Piso 2 A'
                  : 'Seleccioná un cliente o ingresá una dirección...'
              }
            />
          )}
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
          label={editingDelivery ? 'Estado' : 'Estado Inicial'}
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
