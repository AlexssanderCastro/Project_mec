import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import Header from '../Header/Header';
import Footer from '../Footer/Footer';
import Sidebar from '../Sidebar/Sidebar';
import styles from './DashboardLayout.module.css';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const { user } = useAuth();
  
  // Cliente não tem sidebar, apenas header e footer
  if (user?.role === 'CLIENTE') {
    return (
      <div className={styles.simpleLayout}>
        <Header />
        <main className={styles.simpleContent}>
          {children}
        </main>
        <Footer />
      </div>
    );
  }

  // Gerente e Mecânico têm sidebar
  return (
    <div className={styles.dashboardContainer}>
      <Sidebar />
      <div className={styles.mainWrapper}>
        <Header />
        <main className={styles.content}>
          {children}
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default DashboardLayout;
