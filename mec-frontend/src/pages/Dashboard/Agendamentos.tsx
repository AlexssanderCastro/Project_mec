import React from 'react';
import { Container, Card } from 'react-bootstrap';
import styles from './GestaoClientes.module.css';

const Agendamentos: React.FC = () => {
  return (
    <Container fluid className={styles.gestaoClientesPage}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}><i className="fas fa-calendar-alt me-3"></i>Agendamentos</h1>
          <p className={styles.subtitle}>Lista de agendamentos e compromissos</p>
        </div>
      </div>

      <Card className={styles.tableCard}>
        <Card.Body>
          <div className="p-4 text-center text-muted">
            <i className="fas fa-calendar-check fa-3x mb-3"></i>
            <p>Em construção — aqui você verá os agendamentos.</p>
          </div>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Agendamentos;
