import React, { useEffect } from 'react';
import { Button, Divider, Form, Input, InputNumber, Modal, Select, Space, Switch } from 'antd';
import { toDateInputValue } from '../../../utils';
import {
  VEHICLE_MAINTENANCE_TYPES,
  type CreateVehicleMaintenanceDTO,
  type Vehicle,
  type VehicleMaintenance,
} from '../../../interfaces';
import { MaintenanceTypeTag } from './MaintenanceTypeTag';

export interface MaintenanceFormModalProps {
  open: boolean;
  editingMaintenance: VehicleMaintenance | null;
  vehiclesList: Vehicle[];
  preselectedVehicleId?: string;
  submitting: boolean;
  onCancel: () => void;
  onSubmit: (values: CreateVehicleMaintenanceDTO) => Promise<void>;
}

export const MaintenanceFormModal: React.FC<MaintenanceFormModalProps> = ({
  open,
  editingMaintenance,
  vehiclesList,
  preselectedVehicleId,
  submitting,
  onCancel,
  onSubmit,
}) => {
  const [form] = Form.useForm<CreateVehicleMaintenanceDTO>();
  const selectedType = Form.useWatch('vehicleMaintenanceType', form);

  useEffect(() => {
    if (!open) return;

    if (editingMaintenance) {
      const vehicleId =
        typeof editingMaintenance.vehicle === 'string'
          ? editingMaintenance.vehicle
          : editingMaintenance.vehicle._id;

      form.setFieldsValue({
        vehicle: vehicleId,
        vehicleMaintenanceType: editingMaintenance.vehicleMaintenanceType,
        price: editingMaintenance.price,
        date: toDateInputValue(editingMaintenance.date),
        description: editingMaintenance.description || '',
      });
    } else {
      form.resetFields();
      form.setFieldsValue({
        vehicle: preselectedVehicleId,
        vehicleMaintenanceType: 'Combustible',
        date: toDateInputValue(new Date()),
        price: 0,
        description: '',
        setVehicleInMaintenance: false,
      });
    }
  }, [open, editingMaintenance, preselectedVehicleId, form]);

  const handleClose = () => {
    form.resetFields();
    onCancel();
  };

  return (
    <Modal
      title={
        editingMaintenance
          ? 'Modificar Mantenimiento o Gasto'
          : 'Registrar Mantenimiento o Gasto de Vehículo'
      }
      open={open}
      onCancel={handleClose}
      footer={null}
      destroyOnHidden
      width={560}
    >
      <Form<CreateVehicleMaintenanceDTO>
        form={form}
        layout="vertical"
        onFinish={(values) => void onSubmit(values)}
      >
        <Form.Item
          name="vehicle"
          label="Vehículo Asociado"
          rules={[{ required: true, message: 'Selecciona el vehículo asociado' }]}
        >
          <Select
            showSearch
            placeholder="Buscar vehículo por patente o tipo..."
            optionFilterProp="label"
            options={vehiclesList.map((v) => ({
              label: `${v.licensePlate} — ${v.vehicleType} (${v.status})`,
              value: v._id,
            }))}
          />
        </Form.Item>

        <Space style={{ display: 'flex', width: '100%' }} align="start">
          <Form.Item
            name="vehicleMaintenanceType"
            label="Categoría / Tipo de Gasto"
            rules={[{ required: true, message: 'Selecciona una categoría' }]}
            style={{ flex: 1 }}
          >
            <Select
              options={VEHICLE_MAINTENANCE_TYPES.map((type) => ({
                label: <MaintenanceTypeTag type={type} />,
                value: type,
              }))}
            />
          </Form.Item>

          <Form.Item
            name="date"
            label="Fecha"
            rules={[{ required: true, message: 'Selecciona la fecha' }]}
            style={{ width: 175 }}
          >
            <Input type="date" />
          </Form.Item>
        </Space>

        <Form.Item
          name="price"
          label="Monto / Costo ($ ARS)"
          rules={[
            { required: true, message: 'El monto es obligatorio' },
            { type: 'number', min: 0, message: 'El monto no puede ser negativo' },
          ]}
        >
          <InputNumber
            min={0}
            max={100000000}
            step={500}
            style={{ width: '100%' }}
            placeholder="Ej: 58000"
          />
        </Form.Item>

        <Form.Item
          name="description"
          label="Detalle / Observaciones"
          rules={[{ max: 300, message: 'Máximo 300 caracteres' }]}
        >
          <Input.TextArea
            rows={3}
            maxLength={300}
            showCount
            placeholder={
              selectedType === 'Combustible'
                ? 'Ej: Carga de 55 L diésel — Estación YPF'
                : 'Ej: Service preventivo 50.000 km / Reemplazo de pastillas de freno...'
            }
          />
        </Form.Item>

        {!editingMaintenance && selectedType !== 'Combustible' && (
          <>
            <Divider style={{ margin: '12px 0' }} />
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 16,
              }}
            >
              <div>
                <strong>Cambiar estado del vehículo a &ldquo;En mantenimiento&rdquo;</strong>
                <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                  Útil si el vehículo queda ingresado en taller por este trabajo
                </div>
              </div>
              <Form.Item name="setVehicleInMaintenance" valuePropName="checked" noStyle>
                <Switch />
              </Form.Item>
            </div>
          </>
        )}

        <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
          <Space>
            <Button onClick={handleClose}>Cancelar</Button>
            <Button type="primary" htmlType="submit" loading={submitting}>
              {editingMaintenance ? 'Guardar Cambios' : 'Registrar Gasto'}
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  );
};
