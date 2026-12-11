import React from 'react';
import type { ReactNode } from 'react';
import { Alert, Button, Card, Space, Typography } from 'antd';
import { InfoCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes.constant';

const { Title, Text } = Typography;

export interface AuthCardLayoutProps {
  subtitle?: string;
  maxWidth?: number;
  errorMsg?: string | null;
  onClearError?: () => void;
  footerAction?: ReactNode;
  children: ReactNode;
}

export const AuthCardLayout: React.FC<AuthCardLayoutProps> = ({
  subtitle = 'Sistema de Gestión de Flota y Reparto',
  maxWidth = 420,
  errorMsg,
  onClearError,
  footerAction,
  children,
}) => {
  const navigate = useNavigate();

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        background: 'linear-gradient(135deg, #1890ff 0%, #001529 100%)',
        padding: '20px',
      }}
    >
      <Card
        style={{
          width: '100%',
          maxWidth,
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.2)',
          borderRadius: 12,
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <Title level={2} style={{ marginBottom: 4, color: '#1677ff' }}>
            SGFR
          </Title>
          <Text type="secondary">{subtitle}</Text>
        </div>

        {errorMsg && (
          <Alert
            title={errorMsg}
            type="error"
            showIcon
            closable={
              onClearError
                ? { closeIcon: true, onClose: onClearError, 'aria-label': 'close' }
                : false
            }
            style={{ marginBottom: 20 }}
          />
        )}

        {children}

        <div style={{ marginTop: 16, textAlign: 'center' }}>
          <Space orientation="vertical" size={8} style={{ width: '100%' }}>
            {footerAction}
            <Button
              type="link"
              icon={<InfoCircleOutlined />}
              onClick={() => navigate(ROUTES.ABOUT)}
              style={{ padding: 0 }}
            >
              Acerca del Proyecto SGFR
            </Button>
            <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>
              Trabajo Práctico Final - Programación III
            </Text>
          </Space>
        </div>
      </Card>
    </div>
  );
};
