import React from 'react';
import { Typography, Row, Col, Button, Tag, Space, Divider, Card } from 'antd';
import {
  ArrowLeftOutlined,
  CheckCircleFilled,
  SafetyCertificateOutlined,
  ApartmentOutlined,
  ApiOutlined,
  RocketOutlined,
  CarOutlined,
  LoginOutlined,
  DashboardOutlined,
  MergeOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks';
import { ROUTES } from '../../constants/routes.constant';
import { SGFR_COLORS } from '../../configs/theme.config';

const { Title, Paragraph } = Typography;

export const AboutPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  return (
    <Card
      style={{
        maxWidth: 1000,
        margin: '0 auto',
      }}
      styles={{
        body: {
          padding: '32px 32px 40px',
        },
      }}
    >
      {/* Header de navegación contextual */}
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 32,
        }}
      >
        <Button
          type="text"
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate(isAuthenticated ? ROUTES.HOME : ROUTES.LOGIN)}
        >
          {isAuthenticated ? 'Inicio' : 'Login'}
        </Button>

        <Space>
          <Tag color="orange">Programación III</Tag>
          <Tag color="success">TP Final</Tag>
        </Space>
      </header>

      {/* Hero Section */}
      <section style={{ marginBottom: 36, textAlign: 'center' }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 16,
            margin: '0 auto 16px',
            background: 'linear-gradient(135deg, #f97316 0%, #c2410c 100%)',
            boxShadow: '0 8px 20px rgba(234, 88, 12, 0.28)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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

        <Title
          level={1}
          style={{
            marginBottom: 8,
            color: SGFR_COLORS.primary,
            letterSpacing: '-0.02em',
          }}
        >
          SGFR
        </Title>
        <Title
          level={3}
          style={{
            marginTop: 0,
            fontWeight: 600,
            color: SGFR_COLORS.textPrimary,
            letterSpacing: '-0.01em',
          }}
        >
          Sistema de Gestión de Flota y Reparto
        </Title>
        <Paragraph
          style={{
            fontSize: 16.5,
            color: SGFR_COLORS.textSecondary,
            maxWidth: 700,
            margin: '12px auto 0',
            lineHeight: 1.65,
          }}
        >
          Aplicación web para la administración de una empresa de logística
          
        </Paragraph>
      </section>

      <Divider />

      {/* Objetivo del Sistema */}
      <section style={{ marginBottom: 36 }}>
        <Title level={4} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <RocketOutlined style={{ color: SGFR_COLORS.primary }} />
          Objetivo del Sistema
        </Title>
        <Paragraph style={{ fontSize: 15.5, lineHeight: 1.7, color: SGFR_COLORS.textSecondary }}>
          Trabajo final de <strong>Programación III</strong>.
          Permite coordinar vehículos, choferes, hojas de ruta y entregas de mercadería con
          seguimiento de estados y trazabilidad de todos eventos del proceso de
          distribución.
        </Paragraph>
      </section>

      {/* Estructura Base y Arquitectura */}
      <section style={{ marginBottom: 36 }}>
        <Title
          level={4}
          style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}
        >
          <ApartmentOutlined style={{ color: SGFR_COLORS.primary }} />
          Estructura de la aplicación:
        </Title>

        <Row gutter={[20, 20]}>
          <Col xs={24} md={12}>
            <section
              style={{
                height: '100%',
                padding: 20,
                background: SGFR_COLORS.surfaceSubtle,
                borderRadius: 12,
                border: `1px solid ${SGFR_COLORS.borderSubtle}`,
              }}
            >
              <Title
                level={5}
                style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 0 }}
              >
                <SafetyCertificateOutlined style={{ color: SGFR_COLORS.success }} />
                Autenticación y Seguridad
              </Title>
              <Paragraph style={{ color: SGFR_COLORS.textSecondary, marginBottom: 0 }}>
                Manejo de tokens <strong>JWT</strong> almacenados de forma segura con control de
                acceso basado en roles (<strong>Coordinador</strong> y <strong>Chofer</strong>),
                junto con interceptores para expiración de credenciales.
              </Paragraph>
            </section>
          </Col>

          <Col xs={24} md={12}>
            <section
              style={{
                height: '100%',
                padding: 20,
                background: SGFR_COLORS.surfaceSubtle,
                borderRadius: 12,
                border: `1px solid ${SGFR_COLORS.borderSubtle}`,
              }}
            >
              <Title
                level={5}
                style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 0 }}
              >
                <CheckCircleFilled style={{ color: SGFR_COLORS.primary }} />
                UI / UX
              </Title>
              <Paragraph style={{ color: SGFR_COLORS.textSecondary, marginBottom: 0 }}>
                Desarrollado con <strong>Ant Design (antd)</strong>, localización en español (`es_ES`), feedback visual inmediato y diseño 
                responsive.
              </Paragraph>
            </section>
          </Col>

          <Col xs={24} md={12}>
            <section
              style={{
                height: '100%',
                padding: 20,
                background: SGFR_COLORS.surfaceSubtle,
                borderRadius: 12,
                border: `1px solid ${SGFR_COLORS.borderSubtle}`,
              }}
            >
              <Title
                level={5}
                style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 0 }}
              >
                <ApiOutlined style={{ color: SGFR_COLORS.amber }} />
                Cliente API & Comunicación Asíncrona
              </Title>
              <Paragraph style={{ color: SGFR_COLORS.textSecondary, marginBottom: 0 }}>
                Capa de servicios centralizada con <strong>Axios</strong>, inyección automática de
                cabeceras de autorización y manejo estandarizado de errores tanto de red como de
                reglas de negocio.
              </Paragraph>
            </section>
          </Col>

          <Col xs={24} md={12}>
            <section
              style={{
                height: '100%',
                padding: 20,
                background: SGFR_COLORS.surfaceSubtle,
                borderRadius: 12,
                border: `1px solid ${SGFR_COLORS.borderSubtle}`,
              }}
            >
              <Title
                level={5}
                style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 0 }}
              >
                <MergeOutlined style={{ color: SGFR_COLORS.bronze }} />
                Rutas y Control de Navegación
              </Title>
              <Paragraph style={{ color: SGFR_COLORS.textSecondary, marginBottom: 0 }}>
                Enrutamiento SPA con <strong>React Router</strong>, layout interactivo con barra
                lateral, guards de protección de rutas privadas y pantallas de contingencia 404.
              </Paragraph>
            </section>
          </Col>
        </Row>
      </section>

      <Divider />

      {/* Footer / Acciones */}
      <footer
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'flex-end',
          gap: 16,
          marginTop: 20,
        }}
      >
        

        <Space wrap>
          {isAuthenticated ? (
            <>
              <Button onClick={() => navigate(ROUTES.HOME)} icon={<DashboardOutlined />}>
                Panel Principal
              </Button>
              <Button
                type="primary"
                onClick={() => navigate(ROUTES.VEHICLES)}
                icon={<CarOutlined />}
              >
                Ver Flota de Vehículos
              </Button>
            </>
          ) : (
            <Button type="primary" onClick={() => navigate(ROUTES.LOGIN)} icon={<LoginOutlined />}>
              Iniciar Sesión
            </Button>
          )}
        </Space>
      </footer>
    </Card>
  );
};
