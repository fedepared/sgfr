import React, { useState } from 'react';
import { Layout, Menu, Button, Avatar, Dropdown, Space, Typography, Tag } from 'antd';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  DashboardOutlined,
  CarOutlined,
  ToolOutlined,
  TeamOutlined,
  UserAddOutlined,
  SendOutlined,
  UsergroupAddOutlined,
  ScheduleOutlined,
  CompassOutlined,
  UserOutlined,
  LogoutOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks';
import { ROUTES } from '../../constants/routes.constant';
import { ROLES } from '../../constants/roles.constant';
import { SGFR_COLORS } from '../../configs/theme.config';
import type { MenuProps } from 'antd';

const { Header, Sider, Content, Footer } = Layout;
const { Text } = Typography;

const ROUTE_LABELS: Record<string, string> = {
  [ROUTES.HOME]: 'Panel Principal',
  [ROUTES.MY_ROADMAP]: 'Mi Hoja de Ruta',
  [ROUTES.ROADMAPS]: 'Hojas de Ruta',
  [ROUTES.DELIVERIES]: 'Entregas',
  [ROUTES.CUSTOMERS]: 'Clientes',
  [ROUTES.VEHICLES]: 'Vehículos',
  [ROUTES.MAINTENANCES]: 'Mantenimientos y Gastos',
  [ROUTES.DRIVERS]: 'Choferes',
  [ROUTES.REGISTER_DRIVER]: 'Alta de Usuarios',
  [ROUTES.ABOUT]: 'Acerca del Proyecto',
};

const BrandTruckIcon: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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
);

export const MainLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const isCoordinator = user?.role === ROLES.COORDINATOR;
  const isDriver = user?.role === ROLES.DRIVER;

  const currentSectionLabel = ROUTE_LABELS[location.pathname] || 'SGFR';

  const dividerItem = (key: string) => ({
    key,
    type: 'divider' as const,
    style: { borderColor: '#292524', margin: '10px 14px' },
  });

  const menuItems: MenuProps['items'] = [
    {
      key: ROUTES.HOME,
      icon: <DashboardOutlined />,
      label: 'Panel Principal',
    },
    ...(isDriver
      ? [
          {
            key: ROUTES.MY_ROADMAP,
            icon: <CompassOutlined />,
            label: 'Mi Hoja de Ruta',
          },
        ]
      : []),
    ...(isCoordinator
      ? [
          dividerItem('div-ops'),
          {
            key: ROUTES.ROADMAPS,
            icon: <ScheduleOutlined />,
            label: 'Hojas de Ruta',
          },
          {
            key: ROUTES.DELIVERIES,
            icon: <SendOutlined />,
            label: 'Entregas',
          },
          {
            key: ROUTES.CUSTOMERS,
            icon: <UsergroupAddOutlined />,
            label: 'Clientes',
          },
        ]
      : []),
    dividerItem('div-fleet'),
    {
      key: ROUTES.VEHICLES,
      icon: <CarOutlined />,
      label: 'Vehículos',
    },
    ...(isCoordinator
      ? [
          {
            key: ROUTES.MAINTENANCES,
            icon: <ToolOutlined />,
            label: 'Mantenimientos',
          },
          {
            key: ROUTES.DRIVERS,
            icon: <TeamOutlined />,
            label: 'Choferes',
          },
          {
            key: ROUTES.REGISTER_DRIVER,
            icon: <UserAddOutlined />,
            label: 'Alta Usuario',
          },
        ]
      : []),
    dividerItem('div-sys'),
    {
      key: ROUTES.ABOUT,
      icon: <InfoCircleOutlined />,
      label: 'Acerca del Proyecto',
    },
  ];

  const handleMenuClick: MenuProps['onClick'] = (e) => {
    navigate(e.key);
  };

  const handleLogout = () => {
    logout();
    navigate(ROUTES.LOGIN);
  };

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'user-info',
      disabled: true,
      label: (
        <div style={{ padding: '4px 2px' }}>
          <Text strong style={{ color: SGFR_COLORS.textPrimary }}>
            {user?.userName || 'Usuario'}
          </Text>
          <br />
          <Text type="secondary" style={{ fontSize: 12, textTransform: 'capitalize' }}>
            Rol: {user?.role || 'Invitado'}
          </Text>
        </div>
      ),
    },
    {
      type: 'divider',
    },
    {
      key: 'about',
      icon: <InfoCircleOutlined />,
      label: 'Acerca del Proyecto',
      onClick: () => navigate(ROUTES.ABOUT),
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      danger: true,
      label: 'Cerrar Sesión',
      onClick: handleLogout,
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        width={248}
        collapsedWidth={80}
        breakpoint="lg"
        onBreakpoint={(broken) => setCollapsed(broken)}
        theme="dark"
        style={{
          background: SGFR_COLORS.darkSider,
          borderRight: '1px solid #292524',
          position: 'sticky',
          top: 0,
          height: '100vh',
          overflowY: 'auto',
        }}
      >
        <div
          style={{
            height: 68,
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'flex-start',
            gap: 12,
            padding: collapsed ? '0 12px' : '0 20px',
            borderBottom: '1px solid #292524',
            marginBottom: 8,
            cursor: 'pointer',
            userSelect: 'none',
          }}
          onClick={() => navigate(ROUTES.HOME)}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: 'linear-gradient(135deg, #f97316 0%, #c2410c 100%)',
              boxShadow: '0 4px 12px rgba(234, 88, 12, 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <BrandTruckIcon />
          </div>

          {!collapsed && (
            <div style={{ lineHeight: 1.15, overflow: 'hidden' }}>
              <div
                style={{
                  color: '#fafaf9',
                  fontWeight: 800,
                  fontSize: 17,
                  letterSpacing: '0.03em',
                }}
              >
                SGFR
              </div>
              <div
                style={{
                  color: '#a8a29e',
                  fontSize: 11.5,
                  fontWeight: 500,
                  whiteSpace: 'nowrap',
                }}
              >
                Flota y Reparto
              </div>
            </div>
          )}
        </div>

        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={handleMenuClick}
          style={{
            background: 'transparent',
            borderInlineEnd: 'none',
            paddingBottom: 16,
          }}
        />
      </Sider>

      <Layout style={{ background: SGFR_COLORS.canvasBg }}>
        <Header
          style={{
            padding: '0 24px',
            background: 'rgba(255, 255, 255, 0.88)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: `1px solid ${SGFR_COLORS.borderSubtle}`,
            position: 'sticky',
            top: 0,
            zIndex: 20,
          }}
        >
          <Space size={12} align="center">
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              style={{
                fontSize: 16,
                width: 40,
                height: 40,
                borderRadius: 10,
                color: SGFR_COLORS.textSecondary,
              }}
            />
            <Text
              strong
              style={{
                fontSize: 14.5,
                color: SGFR_COLORS.textSecondary,
                letterSpacing: '-0.01em',
              }}
            >
              {currentSectionLabel}
            </Text>
          </Space>

          <Space orientation="horizontal" size={12}>
            
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" arrow>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  cursor: 'pointer',
                  padding: '4px 12px 4px 5px',
                  borderRadius: 999,
                  background: SGFR_COLORS.surfaceSubtle,
                  border: `1px solid ${SGFR_COLORS.border}`,
                  transition: 'border-color 0.15s ease',
                }}
              >
                <Avatar
                  size={30}
                  icon={<UserOutlined />}
                  style={{
                    background: 'linear-gradient(135deg, #f97316 0%, #c2410c 100%)',
                  }}
                />
                <Text strong style={{ fontSize: 13.5, color: SGFR_COLORS.textPrimary }}>
                  {user?.userName || 'Usuario'}
                </Text>
              </div>
            </Dropdown>
          </Space>
        </Header>

        <Content>
          <div className="sgfr-main-content">
            <Outlet />
          </div>
        </Content>

        <Footer
          style={{
            textAlign: 'center',
            color: SGFR_COLORS.textMuted,
            fontSize: 12.5,
            padding: '16px 24px 24px',
          }}
        >
          SGFR · Sistema de Gestión de Flotas y Repartos © {new Date().getFullYear()} — Programación III - <Button
          type="link"
          
          onClick={() => navigate(ROUTES.ABOUT)}
        >
          Acerca del Proyecto
        </Button>
        </Footer>
      </Layout>
    </Layout>
  );
};
