import React from 'react';
import { Card, Descriptions, List, Space, Tag } from 'antd';
import { DetailModal } from '../../../components/common';
import { formatCustomerName, formatDateTime } from '../../../utils';
import type { Delivery } from '../../../interfaces';
import { DeliveryStatusTag } from './DeliveryStatusTag';

export interface DeliveryDetailModalProps {
  delivery: Delivery | null;
  onClose: () => void;
}

export const DeliveryDetailModal: React.FC<DeliveryDetailModalProps> = ({ delivery, onClose }) => {
  return (
    <DetailModal
      title="Detalle de la Entrega"
      open={Boolean(delivery)}
      onClose={onClose}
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

          {delivery.annotations && delivery.annotations.length > 0 && (
            <Card size="small" title="Historial de Anotaciones / Observaciones">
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
            </Card>
          )}
        </Space>
      )}
    </DetailModal>
  );
};
