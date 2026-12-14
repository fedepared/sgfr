import React from 'react';
import type { ReactNode } from 'react';
import { Button, Input, Space } from 'antd';
import { ClearOutlined, SearchOutlined } from '@ant-design/icons';
import { SGFR_COLORS } from '../../configs/theme.config';

export interface FilterBarProps {
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  onSearch?: () => void;
  searchPlaceholder?: string;
  searchWidth?: number;
  onReset?: () => void;
  hasActiveFilters?: boolean;
  resetLabel?: string;
  children?: ReactNode;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  searchValue,
  onSearchChange,
  onSearch,
  searchPlaceholder = 'Buscar...',
  searchWidth = 260,
  onReset,
  hasActiveFilters = false,
  resetLabel = 'Limpiar Filtros',
  children,
}) => {
  const showSearch = onSearchChange !== undefined && onSearch !== undefined;

  return (
    <div
      style={{
        padding: '12px 14px',
        marginBottom: 18,
        borderRadius: 12,
        background: SGFR_COLORS.surfaceSubtle,
        border: `1px solid ${SGFR_COLORS.borderSubtle}`,
      }}
    >
      <Space wrap size={[10, 10]}>
        {showSearch && (
          <Input
            placeholder={searchPlaceholder}
            prefix={<SearchOutlined style={{ color: SGFR_COLORS.textMuted }} />}
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            onPressEnter={onSearch}
            style={{ width: searchWidth, maxWidth: '100%' }}
            allowClear
          />
        )}

        {children}

        {showSearch && (
          <Button type="primary" onClick={onSearch} icon={<SearchOutlined />}>
            Buscar
          </Button>
        )}

        {hasActiveFilters && onReset && (
          <Button icon={<ClearOutlined />} onClick={onReset}>
            {resetLabel}
          </Button>
        )}
      </Space>
    </div>
  );
};
