import React from 'react';
import { Navbar, Nav, Container, Button } from 'react-bootstrap';
import styles from './Header.module.css';
import logoMasterCar from '../../assets/images/logoMasterCar.png';

const Header: React.FC = () => {
  return (
    <Navbar expand="lg" className={styles.navbar} variant="dark" sticky="top">
      <Container>
        <Navbar.Brand href="#home" className={styles.logo}>
          <img src={logoMasterCar} alt="MasterCar Logo" className={styles.logoImage} />
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto align-items-center">
            <Nav.Link href="#home" className={styles.navLink}><i className="fas fa-home"></i> Início</Nav.Link>
            <Nav.Link href="#services" className={styles.navLink}><i className="fas fa-tools"></i> Serviços</Nav.Link>
            <Nav.Link href="#about" className={styles.navLink}><i className="fas fa-info-circle"></i> Sobre Nós</Nav.Link>
            <Nav.Link href="#contact" className={styles.navLink}><i className="fas fa-phone"></i> Contato</Nav.Link>
            <Button href="#login" className={styles.btnLogin}><i className="fas fa-sign-in-alt"></i> Login</Button>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Header;