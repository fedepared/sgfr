import React from 'react';
import { useAuth } from '../../hooks';
import { ROLES } from '../../constants/roles.constant';
import { CoordinatorDashboard } from './components/CoordinatorDashboard';
import { DriverHomeSummary } from './components/DriverHomeSummary';

export const HomePage: React.FC = () => {
  const { user } = useAuth();

  const isDriver = user?.role === ROLES.DRIVER;

  return (
    <div>
      {isDriver ? (
        <DriverHomeSummary userName={user?.userName} />
      ) : (
        <CoordinatorDashboard userName={user?.userName} />
      )}

    </div>
  );
};
