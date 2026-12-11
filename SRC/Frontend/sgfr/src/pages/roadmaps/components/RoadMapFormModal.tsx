import React, { useEffect, useMemo } from 'react';
import { Button, Form, Input, Modal, Select, Space } from 'antd';
import {
  formatCustomerName,
  formatDriverName,
  formatLicenseLabel,
  toDateInputValue,
} from '../../../utils';
import type {
  CreateRoadMapDTO,
  Delivery,
  Driver,
  RoadMap,
  Vehicle,
} from '../../../interfaces';

export interface RoadMapFormModalProps {
  open: boolean;
  editingRoadMap: RoadMap | null;
  vehiclesList: Vehicle[];
  driversList: Driver[];
  deliveriesList: Delivery[];
  submitting: boolean;
  onCancel: () => void;
  onSubmit: (values: CreateRoadMapDTO) => Promise<void>;
}

const getEntityId = (entity: string | { _id: string }): string =>
  typeof entity === 'string' ? entity : entity._id;

export const RoadMapFormModal: React.FC<RoadMapFormModalProps> = ({
  open,
  editingRoadMap,
  vehiclesList,
  driversList,
  deliveriesList,
  submitting,
  onCancel,
  onSubmit,
}) => {
  const [form] = Form.useForm<CreateRoadMapDTO>();

  const mergedVehicles = useMemo(() => {
    const map = new Map<string, Vehicle>();
    vehiclesList.forEach((v) => map.set(v._id, v));

    if (editingRoadMap?.vehicle && typeof editingRoadMap.vehicle !== 'string') {
      if (!map.has(editingRoadMap.vehicle._id)) {
        map.set(editingRoadMap.vehicle._id, editingRoadMap.vehicle);
      }
    }

    return Array.from(map.values());
  }, [vehiclesList, editingRoadMap]);

  const mergedDeliveries = useMemo(() => {
    const map = new Map<string, Delivery>();
    deliveriesList.forEach((d) => map.set(d._id, d));

    if (editingRoadMap?.deliveries) {
      editingRoadMap.deliveries.forEach((d) => {
        if (typeof d !== 'string' && !map.has(d._id)) {
          map.set(d._id, d);
        }
      });
    }

    return Array.from(map.values());
  }, [deliveriesList, editingRoadMap]);

  useEffect(() => {
    if (!open) return;

    if (editingRoadMap) {
      form.setFieldsValue({
        date: toDateInputValue(editingRoadMap.date),
        vehicle: getEntityId(editingRoadMap.vehicle),
        driver: getEntityId(editingRoadMap.driver),
        deliveries: (editingRoadMap.deliveries || []).map(getEntityId),
      });
    } else {
      form.resetFields();
      form.setFieldsValue({
        date: toDateInputValue(new Date()),
        deliveries: [],
      });
    }
  }, [open, editingRoadMap, form]);

  const handleClose = () => {
    form.resetFields();
    onCancel();
  };

  return (
    <Modal
      title={editingRoadMap ? 'Modificar Hoja de Ruta' : 'Armar Nueva Hoja de Ruta'}
      open={open}
      onCancel={handleClose}
      footer={null}
      destroyOnHidden
      width={640}
    >
      <Form<CreateRoadMapDTO>
        form={form}
        layout="vertical"
        onFinish={(values) => void onSubmit(values)}
      >
        <Form.Item
          name="date"
          label="Fecha de Reparto"
          rules={[{ required: true, message: 'Selecciona una fecha para la hoja de ruta' }]}
        >
          <Input type="date" />
        </Form.Item>

        <Form.Item
          name="vehicle"
          label="Vehículo Asignado"
          extra="Los vehículos en mantenimiento no pueden ser asignados a una hoja de ruta."
          rules={[
            { required: true, message: 'Selecciona un vehículo' },
            {
              validator: async (_, value: string | undefined) => {
                if (!value) return;
                const selected = mergedVehicles.find((v) => v._id === value);
                if (selected?.status === 'En mantenimiento') {
                  throw new Error(
                    `El vehículo ${selected.licensePlate} está en mantenimiento y no puede asignarse.`
                  );
                }
              },
            },
          ]}
        >
          <Select
            showSearch
            placeholder="Buscar vehículo por patente o tipo..."
            optionFilterProp="label"
            options={mergedVehicles.map((v) => {
              const inMaintenance = v.status === 'En mantenimiento';
              return {
                label: `${v.licensePlate} — ${v.vehicleType} (${v.capacity.toLocaleString()} kg) · ${v.status}${inMaintenance ? ' (No seleccionable)' : ''}`,
                value: v._id,
                disabled: inMaintenance,
              };
            })}
          />
        </Form.Item>

        <Form.Item
          name="driver"
          label="Chofer Asignado"
          rules={[{ required: true, message: 'Selecciona un chofer' }]}
        >
          <Select
            showSearch
            placeholder="Buscar chofer por apellido, nombre o DNI..."
            optionFilterProp="label"
            options={driversList.map((d) => ({
              label: `${formatDriverName(d)} (DNI: ${d.idCard}) — Lic. ${formatLicenseLabel(d.licenseType)}`,
              value: d._id,
            }))}
          />
        </Form.Item>

        <Form.Item
          name="deliveries"
          label="Entregas a Asignar"
          extra="Puedes seleccionar una o varias entregas para esta hoja de ruta."
        >
          <Select
            mode="multiple"
            showSearch
            allowClear
            placeholder="Buscar entregas por cliente, dirección o franja horaria..."
            optionFilterProp="label"
            options={mergedDeliveries.map((d) => ({
              label: `${formatCustomerName(d.customer)} — ${d.address} (${d.timeRange}) [${d.status}]`,
              value: d._id,
            }))}
          />
        </Form.Item>

        <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
          <Space>
            <Button onClick={handleClose}>Cancelar</Button>
            <Button type="primary" htmlType="submit" loading={submitting}>
              {editingRoadMap ? 'Guardar Cambios' : 'Crear Hoja de Ruta'}
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  );
};
