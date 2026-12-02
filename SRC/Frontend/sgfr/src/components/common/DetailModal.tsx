import React from 'react';
import type { ReactNode } from 'react';
import { Button, Modal } from 'antd';

export interface DetailModalProps {
  title: string;
  open: boolean;
  onClose: () => void;
  width?: number;
  children: ReactNode;
}

export const DetailModal: React.FC<DetailModalProps> = ({
  title,
  open,
  onClose,
  width,
  children,
}) => {
  return (
    <Modal
      title={title}
      open={open}
      onCancel={onClose}
      width={width}
      footer={[
        <Button key="close" type="primary" onClick={onClose}>
          Cerrar
        </Button>,
      ]}
    >
      {children}
    </Modal>
  );
};
