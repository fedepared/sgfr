import React from 'react';
import type { ReactNode } from 'react';
import { Button, Input, Space } from 'antd';
import { SearchOutlined } from '@ant-design/icons';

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
    <Space wrap style={{ marginBottom: 16 }}>
      {showSearch && (
        <Input
          placeholder={searchPlaceholder}
          prefix={<SearchOutlined />}
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          onPressEnter={onSearch}
          style={{ width: searchWidth }}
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
        <Button onClick={onReset}>{resetLabel}</Button>
      )}
    </Space>
  );
};
