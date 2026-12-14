import React from 'react';
import type { ReactNode } from 'react';
import { Typography, Space } from 'antd';
import { SGFR_COLORS } from '../../configs/theme.config';

const { Title, Paragraph } = Typography;

interface PageHeaderProps {
  title?: string;
  subtitle?: string;
  extra?: ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ title, subtitle, extra }) => {
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: 16,
        marginBottom: 24,
      }}
    >
      <div>
        <Title
          level={3}
          style={{
            margin: 0,
            fontWeight: 800,
            letterSpacing: '-0.025em',
            color: SGFR_COLORS.textPrimary,
          }}
        >
          {title}
        </Title>
        {subtitle && (
          <Paragraph
            style={{
              margin: '4px 0 0 0',
              color: SGFR_COLORS.textSecondary,
              fontSize: 14,
            }}
          >
            {subtitle}
          </Paragraph>
        )}
      </div>
      {extra && <Space wrap>{extra}</Space>}
    </div>
  );
};
