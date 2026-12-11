import React from 'react';
import type { ReactNode } from 'react';
import { Card, Skeleton, Statistic, Typography } from 'antd';

const { Text } = Typography;

export interface MetricCardProps {
  title: string;
  value: number | string;
  suffix?: string;
  subtitle?: string;
  prefix?: ReactNode;
  background: string;
  borderColor?: string;
  valueColor?: string;
  loading?: boolean;
  onClick?: () => void;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  suffix,
  subtitle,
  prefix,
  background,
  borderColor,
  valueColor,
  loading = false,
  onClick,
}) => {
  return (
    <Card
      hoverable={Boolean(onClick)}
      onClick={onClick}
      style={{
        background,
        borderColor: borderColor || 'transparent',
        height: '100%',
      }}
    >
      {loading ? (
        <Skeleton active paragraph={{ rows: 1 }} />
      ) : (
        <>
          <Statistic
            title={title}
            value={value}
            suffix={suffix}
            prefix={prefix}
            styles={valueColor ? { content: { color: valueColor } } : undefined}
          />
          {subtitle && (
            <Text type="secondary" style={{ display: 'block', marginTop: 8, fontSize: 12 }}>
              {subtitle}
            </Text>
          )}
        </>
      )}
    </Card>
  );
};
