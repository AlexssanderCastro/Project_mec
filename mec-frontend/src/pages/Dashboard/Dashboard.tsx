import React from 'react';
import { Row, Col, Card } from 'react-bootstrap';
import { useAuth } from '../../contexts/AuthContext';
import styles from './Dashboard.module.css';

const Dashboard: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className={styles.dashboardPage}>
      <div className={styles.header}>
        <h1 className={styles.title}>Dashboard</h1>
        <p className={styles.subtitle}>Visão geral do sistema</p>
      </div>

      {user?.role === 'GERENTE' ? (
        // Dashboard para Gerente - Métricas e KPIs
        <>
          <Row className="mb-4">
            <Col md={6} lg={3} className="mb-3">
              <Card className={styles.statsCard}>
                <Card.Body>
                  <div className={styles.statsIcon}>
                    <i className="fas fa-tools"></i>
                  </div>
                  <h3 className={styles.statsNumber}>24</h3>
                  <p className={styles.statsLabel}>Serviços Ativos</p>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6} lg={3} className="mb-3">
              <Card className={styles.statsCard}>
                <Card.Body>
                  <div className={styles.statsIcon}>
                    <i className="fas fa-calendar-check"></i>
                  </div>
                  <h3 className={styles.statsNumber}>12</h3>
                  <p className={styles.statsLabel}>Agendamentos Hoje</p>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6} lg={3} className="mb-3">
              <Card className={styles.statsCard}>
                <Card.Body>
                  <div className={styles.statsIcon}>
                    <i className="fas fa-users"></i>
                  </div>
                  <h3 className={styles.statsNumber}>156</h3>
                  <p className={styles.statsLabel}>Clientes Ativos</p>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6} lg={3} className="mb-3">
              <Card className={styles.statsCard}>
                <Card.Body>
                  <div className={styles.statsIcon}>
                    <i className="fas fa-dollar-sign"></i>
                  </div>
                  <h3 className={styles.statsNumber}>R$ 12.5k</h3>
                  <p className={styles.statsLabel}>Receita Mensal</p>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          <Row>
            <Col lg={6} className="mb-4">
              <Card className={styles.chartCard}>
                <Card.Body>
                  <h5 className={styles.chartTitle}>
                    <i className="fas fa-chart-line me-2"></i>
                    Serviços por Status
                  </h5>
                  <div className={styles.chartPlaceholder}>
                    <i className="fas fa-chart-pie fa-3x text-muted"></i>
                    <p className="text-muted mt-3">Gráfico em desenvolvimento</p>
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col lg={6} className="mb-4">
              <Card className={styles.chartCard}>
                <Card.Body>
                  <h5 className={styles.chartTitle}>
                    <i className="fas fa-chart-bar me-2"></i>
                    Receita Últimos 6 Meses
                  </h5>
                  <div className={styles.chartPlaceholder}>
                    <i className="fas fa-chart-area fa-3x text-muted"></i>
                    <p className="text-muted mt-3">Gráfico em desenvolvimento</p>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </>
      ) : user?.role === 'CLIENTE' ? (
        // Dashboard para Cliente - Meus Serviços
        <>
          <Row className="mb-4">
            <Col md={4} className="mb-3">
              <Card className={styles.statsCard}>
                <Card.Body>
                  <div className={styles.statsIcon}>
                    <i className="fas fa-tools"></i>
                  </div>
                  <h3 className={styles.statsNumber}>3</h3>
                  <p className={styles.statsLabel}>Serviços Ativos</p>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4} className="mb-3">
              <Card className={styles.statsCard}>
                <Card.Body>
                  <div className={styles.statsIcon}>
                    <i className="fas fa-calendar"></i>
                  </div>
                  <h3 className={styles.statsNumber}>1</h3>
                  <p className={styles.statsLabel}>Próximo Agendamento</p>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4} className="mb-3">
              <Card className={styles.statsCard}>
                <Card.Body>
                  <div className={styles.statsIcon}>
                    <i className="fas fa-car"></i>
                  </div>
                  <h3 className={styles.statsNumber}>2</h3>
                  <p className={styles.statsLabel}>Veículos Cadastrados</p>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          <Row>
            <Col lg={12} className="mb-4">
              <Card className={styles.tableCard}>
                <Card.Body>
                  <h5 className={styles.cardTitle}>
                    <i className="fas fa-history me-2"></i>
                    Histórico de Serviços
                  </h5>
                  <div className={styles.emptyState}>
                    <i className="fas fa-clipboard-list fa-3x text-muted mb-3"></i>
                    <p className="text-muted">Nenhum serviço encontrado</p>
                    <small className="text-muted">Seus serviços aparecerão aqui</small>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </>
      ) : (
        // Dashboard para Mecânico
        <>
          <Row className="mb-4">
            <Col md={4} className="mb-3">
              <Card className={styles.statsCard}>
                <Card.Body>
                  <div className={styles.statsIcon}>
                    <i className="fas fa-wrench"></i>
                  </div>
                  <h3 className={styles.statsNumber}>5</h3>
                  <p className={styles.statsLabel}>Serviços Atribuídos</p>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4} className="mb-3">
              <Card className={styles.statsCard}>
                <Card.Body>
                  <div className={styles.statsIcon}>
                    <i className="fas fa-check-circle"></i>
                  </div>
                  <h3 className={styles.statsNumber}>18</h3>
                  <p className={styles.statsLabel}>Concluídos Este Mês</p>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4} className="mb-3">
              <Card className={styles.statsCard}>
                <Card.Body>
                  <div className={styles.statsIcon}>
                    <i className="fas fa-clock"></i>
                  </div>
                  <h3 className={styles.statsNumber}>2</h3>
                  <p className={styles.statsLabel}>Pendentes</p>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          <Row>
            <Col lg={12} className="mb-4">
              <Card className={styles.tableCard}>
                <Card.Body>
                  <h5 className={styles.cardTitle}>
                    <i className="fas fa-tasks me-2"></i>
                    Meus Serviços
                  </h5>
                  <div className={styles.emptyState}>
                    <i className="fas fa-tools fa-3x text-muted mb-3"></i>
                    <p className="text-muted">Nenhum serviço atribuído</p>
                    <small className="text-muted">Seus serviços aparecerão aqui</small>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </>
      )}
    </div>
  );
};

export default Dashboard;
