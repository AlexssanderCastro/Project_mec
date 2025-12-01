import React, { useEffect, useMemo, useState } from 'react';
import { Card, Row, Col } from 'react-bootstrap';
import type { OrdemServicoResponse } from '../../services/ordemService';
import { ordemService } from '../../services/ordemService';
import { agendamentoService } from '../../services/agendamentoService';
import { clienteService } from '../../services/clienteService';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  TimeScale,
} from 'chart.js';
import { Doughnut, Line } from 'react-chartjs-2';
import styles from './Dashboard.module.css';
import { getOrderStatusLabel } from '../../utils/orderStatus';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, TimeScale);

const lastNMonths = (n: number) => {
  const now = new Date();
  const months: { key: string; label: string }[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleString(undefined, { month: 'short', year: 'numeric' });
    months.push({ key, label });
  }
  return months;
};

const DashboardCharts: React.FC = () => {
  const [ordens, setOrdens] = useState<OrdemServicoResponse[]>([]);
  const [agendCountToday, setAgendCountToday] = useState(0);
  const [clientesCount, setClientesCount] = useState(0);

  useEffect(() => {
    const load = async () => {
      try {
        const o = await ordemService.listar();
        const list: OrdemServicoResponse[] = Array.isArray(o) ? o : (o.content ? o.content : []);
        setOrdens(list || []);
      } catch (e) {
        console.error('Erro ao carregar ordens para dashboard', e);
      }

      try {
        const today = new Date();
        const dateStr = today.toISOString().slice(0, 10);
        const avail = await agendamentoService.availability(dateStr, dateStr);
        // availability may return array of { date, count }
        const todayEntry = Array.isArray(avail) && avail.length > 0 ? (avail[0].count || 0) : 0;
        setAgendCountToday(Number(todayEntry || 0));
      } catch (e) {
        console.error('Erro ao carregar agendamentos', e);
      }

      try {
        const c = await clienteService.listarClientes();
        setClientesCount(Array.isArray(c) ? c.length : 0);
      } catch (e) {
        console.error('Erro ao carregar clientes', e);
      }
    };
    load();
  }, []);

  const statusCounts = useMemo(() => {
    const map = new Map<string, number>();
    ordens.forEach(o => {
      const s = (o.status || 'OUTROS').toString();
      map.set(s, (map.get(s) || 0) + 1);
    });
    return map;
  }, [ordens]);

  const months = lastNMonths(6);
  const revenuePerMonth = useMemo(() => {
    const map = new Map<string, number>();
    months.forEach(m => map.set(m.key, 0));
    ordens.forEach(o => {
      const d = o.createdAt ? new Date(o.createdAt) : null;
      if (!d) return;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (!map.has(key)) return;
      const prev = map.get(key) || 0;
      map.set(key, prev + (o.valorTotal || 0));
    });
    return months.map(m => +(map.get(m.key) || 0).toFixed(2));
  }, [ordens]);

  const doughnutData = {
    labels: Array.from(statusCounts.keys()).map(k => getOrderStatusLabel(k)),
    datasets: [
      {
        label: 'Serviços por status',
        data: Array.from(statusCounts.values()),
        backgroundColor: ['#0d6efd', '#198754', '#ffc107', '#dc3545', '#6c757d', '#0dcaf0', '#6610f2'],
        hoverOffset: 6,
      },
    ],
  };

  const lineData = {
    labels: months.map(m => m.label),
    datasets: [
      {
        label: 'Receita (R$)',
        data: revenuePerMonth,
        borderColor: '#0d6efd',
        backgroundColor: 'rgba(13,110,253,0.1)',
        tension: 0.3,
        fill: true,
      },
    ],
  };

  return (
    <>
      <Row className="mb-4">
        <Col md={6} lg={3} className="mb-3">
          <Card className={styles.statsCard}>
            <Card.Body>
              <div className={styles.statsIcon}><i className="fas fa-tools"></i></div>
              <h3 className={styles.statsNumber}>{ordens.filter(o => o.status && !['FINALIZADA','CANCELADA'].includes(o.status)).length}</h3>
              <p className={styles.statsLabel}>Serviços Ativos</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6} lg={3} className="mb-3">
          <Card className={styles.statsCard}>
            <Card.Body>
              <div className={styles.statsIcon}><i className="fas fa-calendar-check"></i></div>
              <h3 className={styles.statsNumber}>{agendCountToday}</h3>
              <p className={styles.statsLabel}>Agendamentos Hoje</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6} lg={3} className="mb-3">
          <Card className={styles.statsCard}>
            <Card.Body>
              <div className={styles.statsIcon}><i className="fas fa-users"></i></div>
              <h3 className={styles.statsNumber}>{clientesCount}</h3>
              <p className={styles.statsLabel}>Clientes Ativos</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6} lg={3} className="mb-3">
          <Card className={styles.statsCard}>
            <Card.Body>
              <div className={styles.statsIcon}><i className="fas fa-dollar-sign"></i></div>
              <h3 className={styles.statsNumber}>R$ {revenuePerMonth.reduce((a,b) => a + b, 0).toFixed(2)}</h3>
              <p className={styles.statsLabel}>Receita Últimos 6 Meses</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col lg={6} className="mb-4">
          <Card className={styles.chartCard}>
            <Card.Body>
              <h5 className={styles.chartTitle}><i className="fas fa-chart-pie me-2"></i>Serviços por Status</h5>
              <Doughnut data={doughnutData} />
            </Card.Body>
          </Card>
        </Col>
        <Col lg={6} className="mb-4">
          <Card className={styles.chartCard}>
            <Card.Body>
              <h5 className={styles.chartTitle}><i className="fas fa-chart-area me-2"></i>Receita Últimos 6 Meses</h5>
              <Line data={lineData} />
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default DashboardCharts;
