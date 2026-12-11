import React, { useState } from 'react';
import { Form, Input, Button, App } from 'antd';
import { UserOutlined, LockOutlined, LoginOutlined } from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthCardLayout } from '../../components/layout';
import { useAuth } from '../../hooks';
import { ROUTES } from '../../constants/routes.constant';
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
      >
        <Form.Item
          name="userName"
          rules={[{ required: true, message: 'Por favor ingrese su usuario' }]}
        >
          <Input prefix={<UserOutlined />} placeholder="Usuario" />
        </Form.Item>

        <Form.Item
          name="password"
          rules={[{ required: true, message: 'Por favor ingrese su contraseña' }]}
        >
          <Input.Password prefix={<LockOutlined />} placeholder="Contraseña" />
        </Form.Item>

        <Form.Item style={{ marginBottom: 8 }}>
          <Button
            type="primary"
            htmlType="submit"
            icon={<LoginOutlined />}
            loading={loading}
            block
          >
            Iniciar Sesión
          </Button>
        </Form.Item>
      </Form>
    </AuthCardLayout>
  );
};
