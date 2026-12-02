import React from 'react';
import { Button, Space } from 'antd';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';

export interface CrudHeaderActionsProps {
  onRefresh: () => void | Promise<void>;
  loading?: boolean;
  onCreate?: () => void;
  createLabel?: string;
  canCreate?: boolean;
}

export const CrudHeaderActions: React.FC<CrudHeaderActionsProps> = ({
  onRefresh,
  loading = false,
  onCreate,
  createLabel = 'Nuevo',
  canCreate = true,
}) => {
  return (
    <Space>
      <Button icon={<ReloadOutlined />} onClick={() => void onRefresh()} loading={loading}>
        Refrescar
      </Button>
      {canCreate && onCreate && (
        <Button type="primary" icon={<PlusOutlined />} onClick={onCreate}>
          {createLabel}
        </Button>
      )}
    </Space>
  );
};
