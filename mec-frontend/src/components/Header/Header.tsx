import React from 'react';
import { Navbar, Nav, Container, NavDropdown } from 'react-bootstrap';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import styles from './Header.module.css';
import logoMasterCar from '../../assets/images/logoMasterCar.png';

const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const hidePublicLinks = location.pathname === '/login' || location.pathname === '/register';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Navbar expand="lg" className={styles.navbar} variant="dark" sticky="top">
      <Container fluid>
        <Navbar.Brand as={Link} to="/" className={styles.logo}>
          <img src={logoMasterCar} alt="MasterCar Logo" className={styles.logoImage} />
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto align-items-center">
            {user ? (
              <>
                {user.role === 'CLIENTE' ? (
                  <>
                    <Nav.Link as={Link} to="/meus-servicos" className={styles.navLink}>
                      <i className="fas fa-clipboard-list"></i> Meus Serviços
                    </Nav.Link>
                    <Nav.Link as={Link} to="/meus-veiculos" className={styles.navLink}>
                      <i className="fas fa-car"></i> Meus Veículos
                    </Nav.Link>
                    <Nav.Link as={Link} to="/meus-agendamentos" className={styles.navLink}>
                      <i className="fas fa-calendar-check"></i> Meus Agendamentos
                    </Nav.Link>
                  </>
                ) : (
                  <Nav.Link as={Link} to="/dashboard" className={styles.navLink}>
                    <i className="fas fa-home"></i> Dashboard
                  </Nav.Link>
                )}
                
                <NavDropdown 
                  title={
                    <>
                      <i className="fas fa-user-circle"></i> {user.nome}
                    </>
                  } 
                  id="user-dropdown"
                  className={styles.userDropdown}
                  align="end"
                >
                  <NavDropdown.Item as={Link} to="/perfil">
                    <i className="fas fa-user-edit"></i> Meu Perfil
                  </NavDropdown.Item>
                  <NavDropdown.Divider />
                  <NavDropdown.Item onClick={handleLogout}>
                    <i className="fas fa-sign-out-alt"></i> Sair
                  </NavDropdown.Item>
                </NavDropdown>
              </>
            ) : (
              <>
                <Nav.Link as={Link} to="/" className={styles.navLink}><i className="fas fa-home"></i> Início</Nav.Link>
                {!hidePublicLinks && (
                  <>
                    <Nav.Link href="#services" className={styles.navLink}><i className="fas fa-tools"></i> Serviços</Nav.Link>
                    <Nav.Link href="#about" className={styles.navLink}><i className="fas fa-info-circle"></i> Sobre Nós</Nav.Link>
                    <Nav.Link href="#contact" className={styles.navLink}><i className="fas fa-phone"></i> Contato</Nav.Link>
                  </>
                )}
                <Link to="/login" className={`${styles.btnLogin} btn btn-primary`}><i className="fas fa-sign-in-alt"></i> Login</Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Header;