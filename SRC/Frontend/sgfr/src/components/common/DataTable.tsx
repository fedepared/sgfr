import { Pagination, Table } from 'antd';
import type { TableProps } from 'antd';
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table';
import type { PaginationInfo } from '../../interfaces';
import { SGFR_COLORS } from '../../configs/theme.config';

export interface DataTableProps<T extends object> {
  columns: ColumnsType<T>;
  dataSource: T[];
  loading?: boolean;
  rowKey?: string | ((record: T) => string);
  paginationInfo?: PaginationInfo;
  currentPage: number;
  pageSize: number;
  entityLabel: string;
  onChange: (pagination: TablePaginationConfig) => void;
  onRow?: TableProps<T>['onRow'];
  onTableChange?: TableProps<T>['onChange'];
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
  onRow,
  onTableChange,
}: DataTableProps<T>) {
  const effectiveCurrent = paginationInfo?.currentPage || currentPage;
  const effectivePageSize = paginationInfo?.limit || pageSize;
  const totalItems = paginationInfo?.totalItems || 0;

  return (
    <div>
      <Table<T>
        rowKey={rowKey}
        columns={columns}
        dataSource={dataSource}
        loading={loading}
        pagination={false}
        onRow={onRow}
        onChange={onTableChange}
        scroll={{ x: 'max-content' }}
      />
      {totalItems > 0 && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            marginTop: 16,
            paddingTop: 14,
            borderTop: `1px solid ${SGFR_COLORS.borderSubtle}`,
          }}
        >
          <Pagination
            current={effectiveCurrent}
            pageSize={effectivePageSize}
            total={totalItems}
            showSizeChanger
            pageSizeOptions={[5, 10, 20, 50]}
            showTotal={(total) => `Total: ${total} ${entityLabel}`}
            onChange={(page, size) => {
              const nextPage = size !== effectivePageSize ? 1 : page;
              onChange({ current: nextPage, pageSize: size });
            }}
          />
        </div>
      )}
    </div>
  );
}
