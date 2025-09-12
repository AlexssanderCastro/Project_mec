import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import styles from './Footer.module.css';

const Footer: React.FC = () => {
  return (
    <footer className={styles.footer}>
      <Container>
        <Row className="g-4">
          <Col lg={4} md={6}>
            <div className={styles.footerSection}>
              <h3>MasterCar Automecânica</h3>
              <p>Oferecemos os melhores serviços mecânicos com qualidade e garantia para seu veículo.</p>
              <div className={styles.socialIcons}>
                <a href="https://www.instagram.com/mastercarautopecasemecanica/" target="_blank"><i className="fab fa-instagram"></i></a>
                <a href="#"><i className="fab fa-whatsapp"></i></a>               
              </div>
            </div>
          </Col>
          <Col lg={4} md={6}>
            <div className={styles.footerSection}>
              <h3>Horário de Funcionamento</h3>
              <p>Segunda a Sexta: 8h às 18h</p>
              <p>Sábado: 8h às 13h</p>
              <p>Domingo: Fechado</p>
            </div>
          </Col>
          <Col lg={4} md={12}>
            <div className={styles.footerSection}>
              <h3>Links Rápidos</h3>
              <Row>
                <Col sm={6}>
                  <a href="#home"><i className="fas fa-home"></i> Início</a>
                  <a href="#services"><i className="fas fa-tools"></i> Serviços</a>
                  <a href="#about"><i className="fas fa-info-circle"></i> Sobre Nós</a>
                </Col>
                <Col sm={6}>
                  <a href="#contact"><i className="fas fa-phone"></i> Contato</a>
                  <a href="#"><i className="fas fa-calendar-check"></i> Agendamento</a>
                </Col>
              </Row>
            </div>
          </Col>
        </Row>
        <div className={styles.copyright}>
          <p>&copy; 2023 PowerAuto - Todos os direitos reservados</p>
        </div>
      </Container>
    </footer>
  );
};

export default Footer;