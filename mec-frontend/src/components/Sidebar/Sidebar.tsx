import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import styles from './Sidebar.module.css';

const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  return (
    <div className={styles.sidebar}>
      <div className={styles.userInfo}>
        <div className={styles.avatar}>
          <i className="fas fa-user-circle"></i>
        </div>
        <h4>{user?.nome}</h4>
        <span className={styles.role}>{user?.role}</span>
      </div>

      <nav className={styles.menu}>
        <NavLink to="/dashboard" end className={({ isActive }) => isActive ? `${styles.menuItem} ${styles.active}` : styles.menuItem}>
          <i className="fas fa-home"></i>
          <span>Dashboard</span>
        </NavLink>

        {user?.role === 'GERENTE' && (
          <>
            <NavLink to="/funcionarios" className={({ isActive }) => isActive ? `${styles.menuItem} ${styles.active}` : styles.menuItem}>
              <i className="fas fa-users"></i>
              <span>Funcionários</span>
            </NavLink>
            <NavLink to="/produtos" className={({ isActive }) => isActive ? `${styles.menuItem} ${styles.active}` : styles.menuItem}>
              <i className="fas fa-box"></i>
              <span>Produtos</span>
            </NavLink>
            <NavLink to="/veiculos" className={({ isActive }) => isActive ? `${styles.menuItem} ${styles.active}` : styles.menuItem}>
              <i className="fas fa-car"></i>
              <span>Veículos</span>
            </NavLink>
            <NavLink to="/servicos" className={({ isActive }) => isActive ? `${styles.menuItem} ${styles.active}` : styles.menuItem}>
              <i className="fas fa-tools"></i>
              <span>Serviços</span>
            </NavLink>
            <NavLink to="/clientes" className={({ isActive }) => isActive ? `${styles.menuItem} ${styles.active}` : styles.menuItem}>
              <i className="fas fa-users-cog"></i>
              <span>Clientes</span>
            </NavLink>
            <NavLink to="/agendamentos" className={({ isActive }) => isActive ? `${styles.menuItem} ${styles.active}` : styles.menuItem}>
              <i className="fas fa-calendar-alt"></i>
              <span>Agendamentos</span>
            </NavLink>
          </>
        )}

        {user?.role === 'MECANICO' && (
          <>
            <NavLink to="/meus-servicos" className={({ isActive }) => isActive ? `${styles.menuItem} ${styles.active}` : styles.menuItem}>
              <i className="fas fa-wrench"></i>
              <span>Meus Serviços</span>
            </NavLink>
            <NavLink to="/agenda" className={({ isActive }) => isActive ? `${styles.menuItem} ${styles.active}` : styles.menuItem}>
              <i className="fas fa-calendar-check"></i>
              <span>Agenda</span>
            </NavLink>
          </>
        )}

        {user?.role === 'CLIENTE' && (
          <>
            <NavLink to="/meus-servicos" className={({ isActive }) => isActive ? `${styles.menuItem} ${styles.active}` : styles.menuItem}>
              <i className="fas fa-clipboard-list"></i>
              <span>Meus Serviços</span>
            </NavLink>
            <NavLink to="/meus-veiculos" className={({ isActive }) => isActive ? `${styles.menuItem} ${styles.active}` : styles.menuItem}>
              <i className="fas fa-car"></i>
              <span>Meus Veículos</span>
            </NavLink>
            <NavLink to="/agendar" className={({ isActive }) => isActive ? `${styles.menuItem} ${styles.active}` : styles.menuItem}>
              <i className="fas fa-calendar-plus"></i>
              <span>Agendar Serviço</span>
            </NavLink>
          </>
        )}

        <NavLink to="/perfil" className={({ isActive }) => isActive ? `${styles.menuItem} ${styles.active}` : styles.menuItem}>
          <i className="fas fa-user-edit"></i>
          <span>Meu Perfil</span>
        </NavLink>
      </nav>

      <button onClick={handleLogout} className={styles.logoutBtn}>
        <i className="fas fa-sign-out-alt"></i>
        <span>Sair</span>
      </button>
    </div>
  );
};

export default Sidebar;
