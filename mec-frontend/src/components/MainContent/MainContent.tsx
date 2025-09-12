import React from 'react';
import { Container, Row, Col, Button, Card, Image } from 'react-bootstrap';
import styles from './MainContent.module.css';
import ramHomeImage from '../../assets/images/RAM-home.png';

const MainContent: React.FC = () => {
  return (
    <main>
      {/* Hero Section */}
      <section className={styles.hero}>
        <Container>
          <h2>Seu carro em boas mãos</h2>
          <p>Oferecemos serviços mecânicos de qualidade com profissionais especializados e equipamentos de última geração. Cuidamos do seu veículo como se fosse nosso.</p>
          <Button href="#" className={styles.btnAgendar}><i className="fas fa-calendar-check"></i> Agendar Serviço</Button>
          <Button href="#" className={styles.btnAgendar} style={{ backgroundColor: 'var(--secondary-color)', border: '2px solid var(--primary-color)' }}><i className="fas fa-phone"></i> Fale Conosco</Button>
        </Container>
      </section>

      {/* Services Section */}
      <section id="services" className={`${styles.section} ${styles.services}`}>
        <Container>
          <h2 className={styles.sectionTitle}>Nossos Serviços</h2>
          <Row className="g-4 justify-content-center">
            <Col xs={12} sm={6} md={4} lg={3}>
              <Card className={styles.serviceCard}>
                <div className={styles.serviceIcon}><i className="fas fa-oil-can"></i></div>
                <Card.Body>
                  <Card.Title as="h3">Troca de Óleo</Card.Title>
                  <Card.Text>Realizamos troca de óleo com produtos de qualidade e mão de obra especializada.</Card.Text>
                </Card.Body>
              </Card>
            </Col>
            <Col xs={12} sm={6} md={4} lg={3}>
              <Card className={styles.serviceCard}>
                <div className={styles.serviceIcon}><i className="fas fa-car-alt"></i></div>
                <Card.Body>
                  <Card.Title as="h3">Suspensão</Card.Title>
                  <Card.Text>Verificação e reparo de sistemas de suspensão para conforto e segurança.</Card.Text>
                </Card.Body>
              </Card>
            </Col>
            <Col xs={12} sm={6} md={4} lg={3}>
              <Card className={styles.serviceCard}>
                <div className={styles.serviceIcon}><i className="fas fa-car-crash"></i></div>
                <Card.Body>
                  <Card.Title as="h3">Freios</Card.Title>
                  <Card.Text>Manutenção completa do sistema de freios para sua segurança.</Card.Text>
                </Card.Body>
              </Card>
            </Col>
            <Col xs={12} sm={6} md={4} lg={3}>
              <Card className={styles.serviceCard}>
                <div className={styles.serviceIcon}><i className="fas fa-cogs"></i></div>
                <Card.Body>
                  <Card.Title as="h3">Motores</Card.Title>
                  <Card.Text>Diagnóstico e reparo de motores, garantindo o desempenho do seu veículo.</Card.Text>
                </Card.Body>
              </Card>
            </Col>
            <Col xs={12} sm={6} md={4} lg={3}>
              <Card className={styles.serviceCard}>
                <div className={styles.serviceIcon}><i className="fas fa-microchip"></i></div>
                <Card.Body>
                  <Card.Title as="h3">Injeção Eletrônica</Card.Title>
                  <Card.Text>Análise e manutenção do sistema de injeção eletrônica para otimização.</Card.Text>
                </Card.Body>
              </Card>
            </Col>
            <Col xs={12} sm={6} md={4} lg={3}>
              <Card className={styles.serviceCard}>
                <div className={styles.serviceIcon}><i className="fas fa-car-on"></i></div>
                <Card.Body>
                  <Card.Title as="h3">Escapamentos</Card.Title>
                  <Card.Text>Reparo e troca de escapamentos, reduzindo ruídos e emissões.</Card.Text>
                </Card.Body>
              </Card>
            </Col>
            <Col xs={12} sm={6} md={4} lg={3}>
              <Card className={styles.serviceCard}>
                <div className={styles.serviceIcon}><i className="fas fa-gears"></i></div>
                <Card.Body>
                  <Card.Title as="h3">Correias e Embreagens</Card.Title>
                  <Card.Text>Substituição e ajuste de correias e embreagens para o bom funcionamento.</Card.Text>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </section>

      {/* About Section */}
      <section id="about" className={`${styles.section} ${styles.about}`}>
        <Container>
          <Row className="align-items-center g-5">
            <Col lg={6}>
              <div className={styles.aboutText}>
                <h2 className="h1">Por que escolher a MasterCar?</h2>
                <p className="lead">Há 2 anos no mercado, a MasterCar se dedica a oferecer serviços mecânicos de qualidade, com confiança e transparência.</p>
                <p>Contamos com um técnico com mais de 16 anos de experiência no setor automotivo, garantindo diagnósticos precisos e soluções eficientes para o seu veículo.Trabalhamos apenas com peças e produtos de alta qualidade, priorizando a segurança e a satisfação de cada cliente.</p>
                <Button href="#" className={styles.btnAgendar} style={{ margin: '1rem 0 0' }}><i className="fas fa-info-circle"></i> Saiba Mais</Button>
              </div>
            </Col>
            <Col lg={6}>
              <Image src={ramHomeImage} alt="Oficina PowerAuto" fluid rounded className={styles.aboutImage} />
            </Col>
          </Row>
        </Container>
      </section>

      

      {/* Contact Section */}
      <section id="contact" className={`${styles.section} ${styles.contactOptions}`}>
        <Container>
          <h2 className={styles.sectionTitle}>Entre em Contato</h2>
          <p className="lead">Estamos sempre prontos para atendê-lo da melhor forma possível</p>
          <Row className="mt-5 g-4">
            <Col md={4}>
              <div className={styles.contactCard}>
                <div className={styles.contactIcon}><i className="fas fa-phone"></i></div>
                <h3>Telefone</h3>
                <p>(34) 3469-1956</p>
                <p>(34) 98830-5045 HIGOR</p>
                <p>(34) 99815-1225 LEANDRO</p>
              </div>
            </Col>
            <Col md={4}>
              <div className={styles.contactCard}>
                <div className={styles.contactIcon}><i className="fas fa-envelope"></i></div>
                <h3>E-mail</h3>
                <p>mastercarautomecanica@gmail.com</p>
              </div>
            </Col>
            <Col md={4}>
              <div className={styles.contactCard}>
                <div className={styles.contactIcon}><i className="fas fa-map-marker-alt"></i></div>
                <h3>Endereço</h3>
                <p>R. Manoela Marques, 97 - Morada do Sol</p>
                <p>Patrocínio - MG, 38740-000</p>
              </div>
            </Col>
          </Row>
        </Container>
      </section>
    </main>
  );
};

export default MainContent;