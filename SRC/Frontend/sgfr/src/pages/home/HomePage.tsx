import React from 'react';
import { Button, Divider } from 'antd';
import { InfoCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks';
import { ROUTES } from '../../constants/routes.constant';
import { ROLES } from '../../constants/roles.constant';
import { CoordinatorDashboard } from './components/CoordinatorDashboard';
import { DriverHomeSummary } from './components/DriverHomeSummary';

export const HomePage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const isDriver = user?.role === ROLES.DRIVER;

  return (
    <div>
      {isDriver ? (
        <DriverHomeSummary userName={user?.userName} />
      ) : (
        <CoordinatorDashboard userName={user?.userName} />
      )}

      <Divider />

      <section
        style={{
          marginTop: 24,
          padding: '24px 28px',
          background: 'linear-gradient(135deg, #f0f7ff 0%, #ffffff 100%)',
          borderRadius: 12,
          border: '1px solid #d6e4ff',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <div>
          <h3 style={{ margin: '0 0 6px 0', color: '#1d39c4', fontSize: 18 }}>
            Acerca del Proyecto SGFR
          </h3>
          <p style={{ margin: 0, color: '#595959', fontSize: 14 }}>
            Conoce los objetivos, roles, arquitectura y estructura técnica desarrollada para Programación III.
          </p>
        </div>
        <Button
          type="primary"
          icon={<InfoCircleOutlined />}
          onClick={() => navigate(ROUTES.ABOUT)}
        >
          Ver Documentación del Proyecto
        </Button>
      </section>
    </div>
  );
};
