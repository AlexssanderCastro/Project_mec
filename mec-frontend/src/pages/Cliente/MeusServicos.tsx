import React from 'react';
import { Row, Col, Card, Badge } from 'react-bootstrap';
import { useAuth } from '../../contexts/AuthContext';
import styles from './MeusServicos.module.css';
import GestaoOrdens from '../Dashboard/GestaoOrdens';

const MeusServicos: React.FC = () => {
  const auth = useAuth();

  const servicos = [
    {
      id: 1,
      veiculo: 'Honda Civic 2020',
      placa: 'ABC-1234',
      tipo: 'Revisão Preventiva',
      status: 'EM_ANDAMENTO',
      mecanico: 'João Silva',
      dataEntrada: '2025-11-20',
      previsaoEntrega: '2025-11-23',
      valor: 450.00
    },
    {
      id: 2,
      veiculo: 'Toyota Corolla 2019',
      placa: 'XYZ-5678',
      tipo: 'Troca de Óleo',
      status: 'CONCLUIDO',
      mecanico: 'Maria Santos',
      dataEntrada: '2025-11-15',
      previsaoEntrega: '2025-11-15',
      valor: 180.00
    },
    {
      id: 3,
      veiculo: 'Honda Civic 2020',
      placa: 'ABC-1234',
      tipo: 'Alinhamento e Balanceamento',
      status: 'AGUARDANDO',
      mecanico: 'Pendente',
      dataEntrada: '2025-11-22',
      previsaoEntrega: '2025-11-25',
      valor: 250.00
    }
  ];

  const getStatusBadge = (status: string) => {
    const badges = {
      EM_ANDAMENTO: { bg: 'primary', text: 'Em Andamento' },
      CONCLUIDO: { bg: 'success', text: 'Concluído' },
      AGUARDANDO: { bg: 'warning', text: 'Aguardando' },
      CANCELADO: { bg: 'danger', text: 'Cancelado' }
    };
    const badge = badges[status as keyof typeof badges] || { bg: 'secondary', text: status };
    return <Badge bg={badge.bg}>{badge.text}</Badge>;
  };

  return (
    <div className={styles.servicosPage}>
      <div className={styles.header}>
        <h1 className={styles.title}>
          <i className="fas fa-clipboard-list me-3"></i>
          Meus Serviços
        </h1>
        <p className={styles.subtitle}>Acompanhe o status dos seus serviços</p>
      </div>

      <Row className="mb-4">
        <Col md={4} className="mb-3">
          <Card className={styles.statsCard}>
            <Card.Body>
              <div className={styles.statsIcon}>
                <i className="fas fa-tools"></i>
              </div>
              <h3 className={styles.statsNumber}>3</h3>
              <p className={styles.statsLabel}>Total de Serviços</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4} className="mb-3">
          <Card className={styles.statsCard}>
            <Card.Body>
              <div className={styles.statsIcon} style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
                <i className="fas fa-clock"></i>
              </div>
              <h3 className={styles.statsNumber}>1</h3>
              <p className={styles.statsLabel}>Em Andamento</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4} className="mb-3">
          <Card className={styles.statsCard}>
            <Card.Body>
              <div className={styles.statsIcon} style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
                <i className="fas fa-dollar-sign"></i>
              </div>
              <h3 className={styles.statsNumber}>R$ 880</h3>
              <p className={styles.statsLabel}>Total Investido</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        {/* If user is gerente, show manager order list instead of cliente services */}
        {auth.hasRole('GERENTE') ? (
          <Col lg={12}>
            <GestaoOrdens />
          </Col>
        ) : (
          servicos.map(servico => (
            <Col lg={12} key={servico.id} className="mb-4">
              <Card className={styles.servicoCard}>
                <Card.Body>
                  <Row>
                    <Col md={8}>
                      <div className={styles.servicoHeader}>
                        <h4 className={styles.servicoTitulo}>
                          <i className="fas fa-wrench me-2"></i>
                          {servico.tipo}
                        </h4>
                        {getStatusBadge(servico.status)}
                      </div>
                      
                      <div className={styles.servicoInfo}>
                        <div className={styles.infoItem}>
                          <i className="fas fa-car"></i>
                          <span><strong>Veículo:</strong> {servico.veiculo}</span>
                        </div>
                        <div className={styles.infoItem}>
                          <i className="fas fa-id-card"></i>
                          <span><strong>Placa:</strong> {servico.placa}</span>
                        </div>
                        <div className={styles.infoItem}>
                          <i className="fas fa-user-cog"></i>
                          <span><strong>Mecânico:</strong> {servico.mecanico}</span>
                        </div>
                      </div>
                    </Col>
                    
                    <Col md={4}>
                      <div className={styles.servicoDatas}>
                        <div className={styles.dataItem}>
                          <small className="text-muted">Entrada</small>
                          <strong>{new Date(servico.dataEntrada).toLocaleDateString('pt-BR')}</strong>
                        </div>
                        <div className={styles.dataItem}>
                          <small className="text-muted">Previsão</small>
                          <strong>{new Date(servico.previsaoEntrega).toLocaleDateString('pt-BR')}</strong>
                        </div>
                        <div className={styles.valorServico}>
                          <small className="text-muted">Valor</small>
                          <h4 className={styles.valor}>R$ {servico.valor.toFixed(2)}</h4>
                        </div>
                      </div>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Col>
          ))
        )}
      </Row>

      {servicos.length === 0 && (
        <Card className={styles.emptyCard}>
          <Card.Body>
            <div className={styles.emptyState}>
              <i className="fas fa-clipboard-list fa-4x text-muted mb-3"></i>
              <h4>Nenhum serviço encontrado</h4>
              <p className="text-muted">Você ainda não possui serviços cadastrados</p>
            </div>
          </Card.Body>
        </Card>
      )}
    </div>
  );
};

export default MeusServicos;
