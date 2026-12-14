import React, { useState } from 'react';
import { Form, Input, Button, App } from 'antd';
import { UserOutlined, LockOutlined, LoginOutlined } from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthCardLayout } from '../../components/layout';
import { useAuth } from '../../hooks';
import { ROUTES } from '../../constants/routes.constant';
import { SGFR_COLORS } from '../../configs/theme.config';
import type { LoginCredentials } from '../../interfaces';

interface LocationState {
  from?: {
    pathname: string;
  };
}

export const LoginPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { message } = App.useApp();

  const state = location.state as LocationState | null;
  const from = state?.from?.pathname || ROUTES.HOME;

  const handleSubmit = async (values: LoginCredentials) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      await login(values);
      message.success('¡Bienvenido al sistema!');
      navigate(from, { replace: true });
    } catch (err: unknown) {
      const errorText =
        err instanceof Error
          ? err.message
          : 'Error al iniciar sesión. Verifica tus credenciales.';
      setErrorMsg(errorText);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCardLayout errorMsg={errorMsg} onClearError={() => setErrorMsg(null)}>
      <Form<LoginCredentials>
        name="loginForm"
        layout="vertical"
        onFinish={(values) => void handleSubmit(values)}
        autoComplete="off"
        size="large"
        requiredMark={false}
      >
        <Form.Item
          name="userName"
          label="Nombre de usuario"
          rules={[{ required: true, message: 'Por favor ingrese su usuario' }]}
        >
          <Input
            prefix={<UserOutlined style={{ color: SGFR_COLORS.textMuted }} />}
            placeholder="Ej: coord_admin o chofer_juan"
          />
        </Form.Item>

        <Form.Item
          name="password"
          label="Contraseña"
          rules={[{ required: true, message: 'Por favor ingrese su contraseña' }]}
        >
          <Input.Password
            prefix={<LockOutlined style={{ color: SGFR_COLORS.textMuted }} />}
            placeholder="Ingresa tu contraseña"
          />
        </Form.Item>

        <Form.Item style={{ marginBottom: 4, marginTop: 8 }}>
          <Button
            type="primary"
            htmlType="submit"
            icon={<LoginOutlined />}
            loading={loading}
            block
          >
            Ingresar
          </Button>
        </Form.Item>
      </Form>
    </AuthCardLayout>
  );
};
