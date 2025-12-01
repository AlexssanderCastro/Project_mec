import React from 'react';
import { Row, Col, Card } from 'react-bootstrap';
import { useAuth } from '../../contexts/AuthContext';
import styles from './Dashboard.module.css';
import DashboardCharts from './DashboardCharts';

const Dashboard: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className={styles.dashboardPage}>
      <div className={styles.header}>
        <h1 className={styles.title}>Dashboard</h1>
        <p className={styles.subtitle}>Visão geral do sistema</p>
      </div>

      <DashboardCharts />
    </div>
  );
};

export default Dashboard;
