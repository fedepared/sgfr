import React, { useEffect } from 'react';
import { Button, Descriptions, Form, Input, Modal, Select, Space, Tag } from 'antd';
import { formatCustomerName } from '../../../utils';
import {
  DELIVERY_STATUSES,
  type Delivery,
  type UpdateDeliveryStatusDTO,
} from '../../../interfaces';
import { DeliveryStatusTag } from './DeliveryStatusTag';

export interface DeliveryStatusUpdateModalProps {
  delivery: Delivery | null;
  submitting: boolean;
  onCancel: () => void;
  onSubmit: (deliveryId: string, values: UpdateDeliveryStatusDTO) => Promise<void>;
}

export const DeliveryStatusUpdateModal: React.FC<DeliveryStatusUpdateModalProps> = ({
  delivery,
  submitting,
  onCancel,
  onSubmit,
}) => {
  const [form] = Form.useForm<UpdateDeliveryStatusDTO>();

  useEffect(() => {
    if (!delivery) return;

    form.setFieldsValue({
      status: delivery.status,
      observation: '',
    });
  }, [delivery, form]);

  const handleClose = () => {
    form.resetFields();
    onCancel();
  };

  const handleFinish = async (values: UpdateDeliveryStatusDTO) => {
    if (!delivery) return;
    await onSubmit(delivery._id, {
      status: values.status,
      observation: values.observation?.trim() || undefined,
    });
  };

  return (
    <Modal
      title="Actualizar Estado de Entrega"
      open={Boolean(delivery)}
      onCancel={handleClose}
      footer={null}
      destroyOnHidden
      width={540}
    >
      {delivery && (
        <>
          <Descriptions
            bordered
            column={1}
            size="small"
            style={{ marginTop: 12, marginBottom: 16 }}
          >
            <Descriptions.Item label="Cliente">
              <strong>{formatCustomerName(delivery.customer)}</strong>
            </Descriptions.Item>
            <Descriptions.Item label="Dirección">{delivery.address}</Descriptions.Item>
            <Descriptions.Item label="Franja Horaria">
              <Tag color="purple">{delivery.timeRange}</Tag>
            </Descriptions.Item>
          </Descriptions>

          <Form<UpdateDeliveryStatusDTO>
            form={form}
            layout="vertical"
            onFinish={(values) => void handleFinish(values)}
          >
            <Form.Item
              name="status"
              label="Nuevo Estado"
              rules={[{ required: true, message: 'Selecciona el estado de la entrega' }]}
            >
              <Select
                options={DELIVERY_STATUSES.map((s) => ({
                  label: <DeliveryStatusTag status={s} />,
                  value: s,
                }))}
              />
            </Form.Item>

            <Form.Item
              name="observation"
              label="Observación / Incidencia (opcional)"
              rules={[
                { max: 200, message: 'La observación no puede superar los 200 caracteres' },
              ]}
              extra="Deja un comentario sobre la entrega o el motivo en caso de no poder entregar."
            >
              <Input.TextArea
                rows={3}
                maxLength={200}
                showCount
                placeholder="Ej: Entregado al encargado del edificio / Domicilio cerrado, no atiende nadie..."
              />
            </Form.Item>

            <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
              <Space>
                <Button onClick={handleClose}>Cancelar</Button>
                <Button type="primary" htmlType="submit" loading={submitting}>
                  Guardar Actualización
                </Button>
              </Space>
            </Form.Item>
          </Form>
        </>
      )}
    </Modal>
  );
};
