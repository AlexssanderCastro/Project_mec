import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Row, Col } from 'react-bootstrap';
import styles from './OrdemModal.module.css';
import { veiculoService } from '../../services/veiculoService';
import { ordemService } from '../../services/ordemService';
import type { ClienteResponse } from '../../services/clienteService';
import type { Veiculo } from '../../services/veiculoService';

type Props = {
  show: boolean;
  onHide: () => void;
  clientes: ClienteResponse[];
  onCreated: (id?: number) => void;
};

const OrdemModal: React.FC<Props> = ({ show, onHide, clientes, onCreated }) => {
  const [selectedClientId, setSelectedClientId] = useState<number | undefined>(undefined);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [selectedVeiculoId, setSelectedVeiculoId] = useState<number | undefined>(undefined);
  const [loadingVehicles, setLoadingVehicles] = useState(false);
  const [error, setError] = useState('');
  const [touched, setTouched] = useState({ cliente: false, veiculo: false });

  useEffect(() => {
    if (!show) {
      setSelectedClientId(undefined);
      setVeiculos([]);
      setSelectedVeiculoId(undefined);
      setError('');
      setTouched({ cliente: false, veiculo: false });
    }
  }, [show]);

  useEffect(() => {
    if (selectedClientId) carregarVeiculos(selectedClientId);
    else setVeiculos([]);
  }, [selectedClientId]);

  const carregarVeiculos = async (clienteId: number) => {
    setLoadingVehicles(true);
    try {
      const data = await veiculoService.listarPorCliente(clienteId);
      setVeiculos(Array.isArray(data) ? data : []);
    } catch (err: any) {
      console.error('Erro ao carregar veículos', err);
      setError('Erro ao carregar veículos do cliente');
    } finally {
      setLoadingVehicles(false);
    }
  };

  const handleCreate = async () => {
    setError('');
    setTouched({ cliente: true, veiculo: true });
    
    if (!selectedClientId) {
      setError('Selecione um cliente');
      return;
    }
    if (!selectedVeiculoId) {
      setError('Selecione um veículo');
      return;
    }

    try {
      const resp = await ordemService.criarOrdem({ clienteId: selectedClientId, veiculoId: selectedVeiculoId });
      onCreated(resp?.id);
    } catch (err: any) {
      console.error('Erro ao criar ordem', err);
      setError(err?.response?.data?.message || 'Erro ao criar ordem');
    }
  };

  return (
    <Modal show={show} onHide={onHide} size="lg">
      <Modal.Header closeButton>
        <Modal.Title><i className="fas fa-plus me-2"></i>Nova Ordem</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <Row>
            <Col md={8}>
              <Form.Group className="mb-3">
                <Form.Label>Cliente *</Form.Label>
                <Form.Select 
                  value={selectedClientId ?? ''} 
                  onChange={(e) => {
                    setSelectedClientId(Number(e.target.value) || undefined);
                    setTouched({...touched, cliente: true});
                  }}
                  onBlur={() => setTouched({...touched, cliente: true})}
                  isInvalid={!selectedClientId && touched.cliente}
                >
                  <option value="">Selecione um cliente</option>
                  {clientes.map(c => (
                    <option key={c.id} value={c.id}>{c.nome} - {c.email}</option>
                  ))}
                </Form.Select>
                <Form.Control.Feedback type="invalid">Selecione um cliente</Form.Control.Feedback>
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group className="mb-3">
                <Form.Label>Veículo *</Form.Label>
                <Form.Select 
                  value={selectedVeiculoId ?? ''} 
                  onChange={(e) => {
                    setSelectedVeiculoId(Number(e.target.value) || undefined);
                    setTouched({...touched, veiculo: true});
                  }}
                  onBlur={() => setTouched({...touched, veiculo: true})}
                  disabled={!selectedClientId || loadingVehicles}
                  isInvalid={!selectedVeiculoId && touched.veiculo}
                >
                  <option value="">Selecione um veículo</option>
                  {veiculos.map(v => (
                    <option key={v.id} value={v.id}>{v.placa} - {v.marca} {v.modelo}</option>
                  ))}
                </Form.Select>
                <Form.Control.Feedback type="invalid">Selecione um veículo</Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>

          {loadingVehicles && <div className="text-center"><i className="fas fa-spinner fa-spin"></i> Carregando veículos...</div>}

          {error && <div className={styles.error}>{error}</div>}
        </Form>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>Cancelar</Button>
        <Button variant="primary" onClick={handleCreate}>Criar Ordem</Button>
      </Modal.Footer>
    </Modal>
  );
};

export default OrdemModal;
