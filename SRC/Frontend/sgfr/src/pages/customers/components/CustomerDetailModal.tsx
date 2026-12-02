import React from 'react';
import { Descriptions, Tag } from 'antd';
import { DetailModal } from '../../../components/common';
import { formatAddress, formatDateTime } from '../../../utils';
import type { Customer, CustomerAddress } from '../../../interfaces';

export interface CustomerDetailModalProps {
  customer: Customer | null;
  onClose: () => void;
}

export const CustomerDetailModal: React.FC<CustomerDetailModalProps> = ({ customer, onClose }) => {
  return (
    <DetailModal
      title={`Detalle de Cliente - ${customer ? `${customer.name} ${customer.lastName}` : ''}`}
      open={Boolean(customer)}
      onClose={onClose}
    >
      {customer && (
        <Descriptions bordered column={1} size="small" style={{ marginTop: 16 }}>
          <Descriptions.Item label="Nombre Completo">
            <strong>
              {customer.lastName}, {customer.name}
            </strong>
          </Descriptions.Item>
          <Descriptions.Item label="DNI / CUIT">
            {customer.idCard?.toLocaleString()}
          </Descriptions.Item>
          <Descriptions.Item label="Domicilios Registrados">
            {customer.addresses && customer.addresses.length > 0 ? (
              <ul style={{ paddingLeft: 18, margin: 0 }}>
                {customer.addresses.map((addr: CustomerAddress, idx: number) => (
                  <li key={idx}>{formatAddress(addr, true)}</li>
                ))}
              </ul>
            ) : (
              <Tag color="default">Sin domicilios</Tag>
            )}
          </Descriptions.Item>
          {customer.createdAt && (
            <Descriptions.Item label="Fecha de Alta">
              {formatDateTime(customer.createdAt)}
            </Descriptions.Item>
          )}
          {customer.updatedAt && (
            <Descriptions.Item label="Última Modificación">
              {formatDateTime(customer.updatedAt)}
            </Descriptions.Item>
          )}
        </Descriptions>
      )}
    </DetailModal>
  );
};
