import React from 'react';
import { Modal, Button } from 'react-bootstrap';
import styles from './ConfirmDialog.module.css';

interface ConfirmDialogProps {
  show: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'primary';
  onConfirm: () => void;
  onCancel: () => void;
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  show,
  title,
  message,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  variant = 'danger',
  onConfirm,
  onCancel,
}) => {
  return (
    <Modal show={show} onHide={onCancel} centered>
      <Modal.Header closeButton className={styles.header}>
        <Modal.Title>
          <i className={`fas ${variant === 'danger' ? 'fa-exclamation-triangle' : variant === 'warning' ? 'fa-exclamation-circle' : 'fa-question-circle'} me-2`}></i>
          {title}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className={styles.body}>
        {message}
      </Modal.Body>
      <Modal.Footer className={styles.footer}>
        <Button variant="outline-secondary" onClick={onCancel}>
          {cancelText}
        </Button>
        <Button variant={variant} onClick={onConfirm}>
          {confirmText}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default ConfirmDialog;
