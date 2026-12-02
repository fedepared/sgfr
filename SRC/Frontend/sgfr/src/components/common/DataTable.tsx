import { Table } from 'antd';
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table';
import type { PaginationInfo } from '../../interfaces';

export interface DataTableProps<T extends object> {
  columns: ColumnsType<T>;
  dataSource: T[];
  loading?: boolean;
  rowKey?: string;
  paginationInfo?: PaginationInfo;
  currentPage: number;
  pageSize: number;
  entityLabel: string;
  onChange: (pagination: TablePaginationConfig) => void;
}

export function DataTable<T extends object>({
  columns,
  dataSource,
  loading = false,
  rowKey = '_id',
  paginationInfo,
  currentPage,
  pageSize,
  entityLabel,
  onChange,
}: DataTableProps<T>) {
  return (
    <Table<T>
      rowKey={rowKey}
      columns={columns}
      dataSource={dataSource}
      loading={loading}
      pagination={{
        current: paginationInfo?.currentPage || currentPage,
        pageSize: paginationInfo?.limit || pageSize,
        total: paginationInfo?.totalItems || 0,
        showSizeChanger: true,
        pageSizeOptions: ['5', '10', '20', '50'],
        showTotal: (total) => `Total: ${total} ${entityLabel}`,
      }}
      onChange={onChange}
    />
  );
}
