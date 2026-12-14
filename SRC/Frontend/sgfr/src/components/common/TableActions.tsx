import React from 'react';
import { Button, Popconfirm, Space, Tooltip } from 'antd';
import { DeleteOutlined, EditOutlined, EyeOutlined } from '@ant-design/icons';
import { SGFR_COLORS } from '../../configs/theme.config';

export interface TableActionsProps {
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void | Promise<void>;
  canEdit?: boolean;
  canDelete?: boolean;
  viewTooltip?: string;
  editTooltip?: string;
  deleteTooltip?: string;
  deleteTitle?: string;
  deleteDescription?: string;
}

export const TableActions: React.FC<TableActionsProps> = ({
  onView,
  onEdit,
  onDelete,
  canEdit = true,
  canDelete = true,
  viewTooltip = 'Ver detalles',
  editTooltip = 'Editar',
  deleteTooltip = 'Eliminar',
  deleteTitle = '¿Eliminar registro?',
  deleteDescription = '¿Estás seguro de que deseas eliminar este registro?',
}) => {
  return (
    <Space orientation="horizontal" size={4}>
      {onView && (
        <Tooltip title={viewTooltip}>
          <Button
            type="text"
            icon={<EyeOutlined style={{ color: SGFR_COLORS.textSecondary }} />}
            onClick={onView}
          />
        </Tooltip>
      )}

      {canEdit && onEdit && (
        <Tooltip title={editTooltip}>
          <Button
            type="text"
            icon={<EditOutlined style={{ color: SGFR_COLORS.amber }} />}
            onClick={onEdit}
          />
        </Tooltip>
      )}

      {canDelete && onDelete && (
        <Tooltip title={deleteTooltip}>
          <Popconfirm
            title={deleteTitle}
            description={deleteDescription}
            onConfirm={() => void onDelete()}
            okText="Sí, eliminar"
            cancelText="Cancelar"
            okButtonProps={{ danger: true }}
          >
            <Button type="text" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Tooltip>
      )}
    </Space>
  );
};
