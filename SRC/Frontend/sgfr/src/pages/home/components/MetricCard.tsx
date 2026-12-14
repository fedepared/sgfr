import React from 'react';
import type { ReactNode } from 'react';
import { Card, Skeleton, Typography } from 'antd';
import { SGFR_COLORS } from '../../../configs/theme.config';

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
  const accentColor = valueColor || SGFR_COLORS.primary;

  return (
    <Card
      hoverable={Boolean(onClick)}
      onClick={onClick}
      style={{
        background: '#ffffff',
        borderColor: borderColor || SGFR_COLORS.borderSubtle,
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
      }}
      styles={{
        body: {
          padding: '20px 22px',
        },
      }}
    >
      {/* Barra superior sutil de acento */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: accentColor,
          opacity: 0.85,
        }}
      />

      {loading ? (
        <Skeleton active paragraph={{ rows: 1 }} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <Text
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: SGFR_COLORS.textSecondary,
              }}
            >
              {title}
            </Text>

            {prefix && (
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  background,
                  border: `1px solid ${borderColor || SGFR_COLORS.borderSubtle}`,
                  color: accentColor,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 17,
                  flexShrink: 0,
                }}
              >
                {prefix}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span
              style={{
                fontSize: 28,
                fontWeight: 800,
                lineHeight: 1.15,
                letterSpacing: '-0.025em',
                color: valueColor || SGFR_COLORS.textPrimary,
              }}
            >
              {value}
            </span>
            {suffix && (
              <span
                style={{
                  fontSize: 15,
                  fontWeight: 600,
                  color: SGFR_COLORS.textMuted,
                }}
              >
                {suffix}
              </span>
            )}
          </div>

          {subtitle && (
            <Text
              style={{
                display: 'block',
                fontSize: 12.5,
                color: SGFR_COLORS.textMuted,
              }}
            >
              {subtitle}
            </Text>
          )}
        </div>
      )}
    </Card>
  );
};
