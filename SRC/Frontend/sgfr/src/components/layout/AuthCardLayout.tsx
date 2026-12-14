import React from 'react';
import type { ReactNode } from 'react';
import { Alert, Button, Card, Space, Typography } from 'antd';
import {
  CarOutlined,
  CompassOutlined,
  InfoCircleOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes.constant';
import { SGFR_COLORS } from '../../configs/theme.config';

const { Title } = Typography;

export interface AuthCardLayoutProps {
  title?: string;
  subtitle?: string;
  maxWidth?: number;
  errorMsg?: string | null;
  onClearError?: () => void;
  footerAction?: ReactNode;
  children: ReactNode;
}

const HIGHLIGHTS = [
  {
    icon: <CompassOutlined style={{ color: '#fb923c', fontSize: 18 }} />,
    title: 'Hojas de Ruta y Entregas',
    desc: 'Planificación diaria y trazabilidad de estados.',
  },
  {
    icon: <CarOutlined style={{ color: '#fbbf24', fontSize: 18 }} />,
    title: 'Gestión Integral de Flota',
    desc: 'Disponibilidad de unidades, taller y control de gastos operativos.',
  },
  {
    icon: <SafetyCertificateOutlined style={{ color: '#4ade80', fontSize: 18 }} />,
    title: 'Entornos por Rol Operativo',
    desc: 'Paneles para Coordinadores y Choferes de reparto.',
  },
];

export const AuthCardLayout: React.FC<AuthCardLayoutProps> = ({
  title = 'Iniciar Sesión',
  maxWidth = 430,
  errorMsg,
  onClearError,
  footerAction,
  children,
}) => {
  const navigate = useNavigate();

  return (
    <div className="sgfr-auth-split">
      <aside className="sgfr-auth-brand-panel">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: 'linear-gradient(135deg, #f97316 0%, #c2410c 100%)',
              boxShadow: '0 6px 18px rgba(234, 88, 12, 0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M3 6.5C3 5.67157 3.67157 5 4.5 5H14.5C15.3284 5 16 5.67157 16 6.5V16H3V6.5Z"
                fill="#ffffff"
              />
              <path
                d="M16 9H19.191C19.7573 9 20.275 9.31992 20.5282 9.82635L21.8422 12.4543C21.946 12.6619 22 12.8908 22 13.1228V16H16V9Z"
                fill="#ffedd5"
              />
              <circle cx="7.5" cy="17.5" r="2.2" fill="#1c1917" stroke="#ffffff" strokeWidth="1.5" />
              <circle cx="18.5" cy="17.5" r="2.2" fill="#1c1917" stroke="#ffffff" strokeWidth="1.5" />
            </svg>
          </div>

          <div>
            <div
              style={{
                color: '#fafaf9',
                fontWeight: 800,
                fontSize: 20,
                letterSpacing: '0.04em',
                lineHeight: 1.1,
              }}
            >
              SGFR
            </div>
            <div style={{ color: '#fdba74', fontSize: 12.5, fontWeight: 500 }}>
              Sistema de Gestión de Flota y Reparto
            </div>
          </div>
        </div>

        <div className="sgfr-auth-brand-highlights" style={{ maxWidth: 732, margin: '32px 0' }}>
          <h1
            style={{
              color: '#fafaf9',
              fontSize: 32,
              fontWeight: 800,
              lineHeight: 1.2,
              letterSpacing: '-0.025em',
              marginBottom: 14,
            }}
          >
            Logística ágil y trazabilidad en cada entrega.
          </h1>
          

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {HIGHLIGHTS.map((item) => (
              <div
                key={item.title}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 14,
                  padding: '14px 16px',
                  borderRadius: 12,
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.09)',
                }}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 9,
                    background: 'rgba(234, 88, 12, 0.16)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {item.icon}
                </div>
                <div>
                  <div style={{ color: '#fafaf9', fontWeight: 600, fontSize: 14 }}>
                    {item.title}
                  </div>
                  <div style={{ color: '#a8a29e', fontSize: 13, marginTop: 2 }}>{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 8,
            color: '#a8a29e',
            fontSize: 12.5,
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            paddingTop: 16,
          }}
        >
          <span>Trabajo Práctico Final · Programación III</span>
          <span>{new Date().getFullYear()}</span>
        </div>
      </aside>

      {/* Panel derecho: Formulario limpio */}
      <main className="sgfr-auth-form-panel">
        <Card
          style={{
            width: '100%',
            maxWidth,
            borderRadius: 16,
            border: `1px solid ${SGFR_COLORS.border}`,
            boxShadow: '0 8px 30px rgba(28, 25, 23, 0.06)',
            padding: '8px 4px',
          }}
        >
          <div style={{ marginBottom: 24 }}>
            <Title
              level={3}
              style={{
                margin: '0 0 6px 0',
                color: SGFR_COLORS.primary,
                letterSpacing: '-0.02em',
              }}
            >
              {title}
            </Title>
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

          <div
            style={{
              marginTop: 20,
              paddingTop: 16,
              borderTop: `1px solid ${SGFR_COLORS.borderSubtle}`,
              textAlign: 'center',
            }}
          >
            <Space orientation="vertical" size={6} style={{ width: '100%' }}>
              {footerAction}
              <Button
                type="link"
                icon={<InfoCircleOutlined />}
                onClick={() => navigate(ROUTES.ABOUT)}
                style={{ padding: 0, fontWeight: 500 }}
              >
                Acerca del Proyecto
              </Button>
            </Space>
          </div>
        </Card>
      </main>
    </div>
  );
};
