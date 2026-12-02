import React from 'react';
import { Descriptions, Tag } from 'antd';
import { SafetyCertificateOutlined } from '@ant-design/icons';
import { DetailModal } from '../../../components/common';
import { formatDateTime, formatLicenseLabel } from '../../../utils';
import type { Driver } from '../../../interfaces';

export interface DriverDetailModalProps {
  driver: Driver | null;
  onClose: () => void;
}

export const DriverDetailModal: React.FC<DriverDetailModalProps> = ({ driver, onClose }) => {
  return (
    <DetailModal
      title={`Detalle de Chofer - ${driver ? `${driver.name} ${driver.lastName}` : ''}`}
      open={Boolean(driver)}
      onClose={onClose}
    >
      {driver && (
        <Descriptions bordered column={1} size="small" style={{ marginTop: 16 }}>
          <Descriptions.Item label="Nombre Completo">
            <strong>
              {driver.lastName}, {driver.name}
            </strong>
          </Descriptions.Item>
          <Descriptions.Item label="DNI">{driver.idCard?.toLocaleString()}</Descriptions.Item>
          <Descriptions.Item label="Tipo de Licencia">
            <Tag color="cyan">{formatLicenseLabel(driver.licenseType)}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Cuenta de Usuario">
            {typeof driver.user === 'object' && driver.user?.userName ? (
              <Tag color="green" icon={<SafetyCertificateOutlined />}>
                {driver.user.userName}
              </Tag>
            ) : (
              <Tag color="default">Sin Usuario Vinculado</Tag>
            )}
          </Descriptions.Item>
          {driver.createdAt && (
            <Descriptions.Item label="Fecha de Alta">
              {formatDateTime(driver.createdAt)}
            </Descriptions.Item>
          )}
          {driver.updatedAt && (
            <Descriptions.Item label="Última Modificación">
              {formatDateTime(driver.updatedAt)}
            </Descriptions.Item>
          )}
        </Descriptions>
      )}
    </DetailModal>
  );
};
