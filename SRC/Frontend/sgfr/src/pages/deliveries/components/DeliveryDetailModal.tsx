import React, { useState } from 'react';
import { Button, Card, Descriptions, Empty, Input, List, Space, Tag } from 'antd';
import { MessageOutlined } from '@ant-design/icons';
import { DetailModal } from '../../../components/common';
import {
  formatCustomerName,
  formatDate,
  formatDateTime,
  formatDriverName,
  formatVehicleLabel,
} from '../../../utils';
import type { Delivery } from '../../../interfaces';
import { DeliveryStatusTag } from './DeliveryStatusTag';

export interface DeliveryDetailModalProps {
  delivery: Delivery | null;
  onClose: () => void;
  onAddObservation?: (deliveryId: string, detail: string) => Promise<void>;
  addingObservation?: boolean;
}

export const DeliveryDetailModal: React.FC<DeliveryDetailModalProps> = ({
  delivery,
  onClose,
  onAddObservation,
  addingObservation = false,
}) => {
  const [observationText, setObservationText] = useState<string>('');

  const handleClose = () => {
    setObservationText('');
    onClose();
  };

  const handleSubmitObservation = async () => {
    if (!delivery || !onAddObservation || !observationText.trim()) return;
    await onAddObservation(delivery._id, observationText.trim());
    setObservationText('');
  };

  return (
    <DetailModal
      title="Detalle de la Entrega"
      open={Boolean(delivery)}
      onClose={handleClose}
      width={650}
    >
      {delivery && (
        <Space orientation="vertical" size="middle" style={{ width: '100%', marginTop: 16 }}>
          <Descriptions bordered column={1} size="small">
            <Descriptions.Item label="Cliente Destinatario">
              <strong>{formatCustomerName(delivery.customer)}</strong>
            </Descriptions.Item>
            <Descriptions.Item label="Dirección de Entrega">{delivery.address}</Descriptions.Item>
            <Descriptions.Item label="Franja Horaria">
              <Tag color="purple">{delivery.timeRange}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Distancia">{delivery.distance} km</Descriptions.Item>
            <Descriptions.Item label="Estado Actual">
              <DeliveryStatusTag status={delivery.status} />
            </Descriptions.Item>
            <Descriptions.Item label="Hoja de Ruta">
              {delivery.roadMap ? (
                <Space wrap size="small">
                  <strong>{formatDate(delivery.roadMap.date)}</strong>
                  {delivery.roadMap.vehicle && (
                    <Tag color="geekblue">{formatVehicleLabel(delivery.roadMap.vehicle)}</Tag>
                  )}
                  {delivery.roadMap.driver && (
                    <Tag color="cyan">{formatDriverName(delivery.roadMap.driver)}</Tag>
                  )}
                </Space>
              ) : (
                <Tag color="default">Sin hoja de ruta asignada</Tag>
              )}
            </Descriptions.Item>
            {delivery.createdAt && (
              <Descriptions.Item label="Fecha de Creación">
                {formatDateTime(delivery.createdAt)}
              </Descriptions.Item>
            )}
            {delivery.updatedAt && (
              <Descriptions.Item label="Última Actualización">
                {formatDateTime(delivery.updatedAt)}
              </Descriptions.Item>
            )}
          </Descriptions>

          <Card size="small" title="Historial de Anotaciones / Observaciones">
            {delivery.annotations && delivery.annotations.length > 0 ? (
              <List
                size="small"
                dataSource={delivery.annotations}
                renderItem={(item) => (
                  <List.Item>
                    <List.Item.Meta
                      title={
                        <Space>
                          {item.status && <DeliveryStatusTag status={item.status} />}
                          <span style={{ fontSize: 12, color: '#8c8c8c' }}>
                            {item.createdAt ? formatDateTime(item.createdAt) : ''}
                          </span>
                        </Space>
                      }
                      description={item.detail}
                    />
                  </List.Item>
                )}
              />
            ) : (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="Sin observaciones registradas"
              />
            )}

            {onAddObservation && (
              <div style={{ marginTop: 12 }}>
                <Input.TextArea
                  rows={2}
                  maxLength={200}
                  showCount
                  value={observationText}
                  onChange={(e) => setObservationText(e.target.value)}
                  placeholder="Agregar una nueva observación o incidencia..."
                />
                <div style={{ marginTop: 8, textAlign: 'right' }}>
                  <Button
                    type="primary"
                    size="small"
                    icon={<MessageOutlined />}
                    disabled={!observationText.trim()}
                    loading={addingObservation}
                    onClick={() => void handleSubmitObservation()}
                  >
                    Agregar Observación
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </Space>
      )}
    </DetailModal>
  );
};
