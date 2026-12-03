import React, { useEffect } from 'react';
import { Button, Form, Input, InputNumber, Modal, Select, Space } from 'antd';
import {
  VEHICLE_STATUSES,
  VEHICLE_TYPES,
  type CreateVehicleDTO,
  type Vehicle,
} from '../../../interfaces';

export interface VehicleFormModalProps {
  open: boolean;
  editingVehicle: Vehicle | null;
  submitting: boolean;
  onCancel: () => void;
  onSubmit: (values: CreateVehicleDTO) => Promise<void>;
}

export const VehicleFormModal: React.FC<VehicleFormModalProps> = ({
  open,
  editingVehicle,
  submitting,
  onCancel,
  onSubmit,
}) => {
  const [form] = Form.useForm<CreateVehicleDTO>();

  useEffect(() => {
    if (!open) return;

    if (editingVehicle) {
      form.setFieldsValue({
        licensePlate: editingVehicle.licensePlate,
        vehicleType: editingVehicle.vehicleType,
        capacity: editingVehicle.capacity,
        status: editingVehicle.status,
      });
    } else {
      form.resetFields();
      form.setFieldsValue({
        vehicleType: 'Camion',
        status: 'Disponible',
        capacity: 1000,
      });
    }
  }, [open, editingVehicle, form]);

  const handleClose = () => {
    form.resetFields();
    onCancel();
  };

  return (
    <Modal
      title={
        editingVehicle
          ? `Modificar Vehículo: ${editingVehicle.licensePlate}`
          : 'Registrar Nuevo Vehículo'
      }
      open={open}
      onCancel={handleClose}
      footer={null}
      destroyOnHidden
    >
      <Form<CreateVehicleDTO>
        form={form}
        layout="vertical"
        onFinish={(values) => void onSubmit(values)}
        initialValues={{
          vehicleType: 'Camion',
          status: 'Disponible',
          capacity: 1000,
        }}
      >
        <Form.Item
          name="licensePlate"
          label="Patente / Matrícula"
          rules={[
            { required: true, message: 'La patente es obligatoria' },
            { min: 6, message: 'Mínimo 6 caracteres' },
          ]}
        >
          <Input placeholder="Ej: AF123CD" style={{ textTransform: 'uppercase' }} />
        </Form.Item>

        <Form.Item
          name="vehicleType"
          label="Tipo de Vehículo"
          rules={[{ required: true, message: 'El tipo de vehículo es obligatorio' }]}
        >
          <Select
            options={VEHICLE_TYPES.map((type) => ({
              label: type,
              value: type,
            }))}
          />
        </Form.Item>

        <Form.Item
          name="status"
          label="Estado del Vehículo"
          rules={[{ required: true, message: 'El estado es obligatorio' }]}
        >
          <Select
            options={VEHICLE_STATUSES.map((status) => ({
              label: status,
              value: status,
            }))}
          />
        </Form.Item>

        <Form.Item
          name="capacity"
          label="Capacidad de Carga (kg)"
          rules={[
            { required: true, message: 'La capacidad es obligatoria' },
            {
              type: 'number',
              min: 0,
              message: 'Debe ser un número mayor o igual a 0',
            },
          ]}
        >
          <InputNumber min={0} max={100000} style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
          <Space>
            <Button onClick={handleClose}>Cancelar</Button>
            <Button type="primary" htmlType="submit" loading={submitting}>
              {editingVehicle ? 'Guardar Cambios' : 'Registrar Vehículo'}
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  );
};
