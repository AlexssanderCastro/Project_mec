import React, { useEffect, useState } from 'react';
import { Toast, ToastContainer } from 'react-bootstrap';
import styles from './Agendar.module.css';
import { agendamentoService } from '../../services/agendamentoService';
import { veiculoService } from '../../services/veiculoService';
import { clienteService } from '../../services/clienteService';
import { useAuth } from '../../contexts/AuthContext';
import { useLocation, useNavigate } from 'react-router-dom';

const TIMES = [
  '08:00','08:30','09:00','09:30','10:00','10:30','11:00','11:30','13:00','13:30','14:00','14:30','15:00','15:30','16:00','16:30','17:00','17:30'
];

function formatDate(d: Date) {
  return d.toISOString().slice(0,10);
}

const Agendar: React.FC = () => {
  const [current, setCurrent] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [availability, setAvailability] = useState<Record<string, number>>({});
  const [veiculos, setVeiculos] = useState<any[]>([]);
  const [clientes, setClientes] = useState<any[]>([]);
  const [selectedVeiculo, setSelectedVeiculo] = useState<number | undefined>(undefined);
  const [selectedCliente, setSelectedCliente] = useState<number | undefined>(undefined);
  const [, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [serviceType, setServiceType] = useState<string>('');
  const [step, setStep] = useState<'service'|'date'|'time'|'confirm'>('service');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{[key: string]: string}>({});
  const [touched, setTouched] = useState<{[key: string]: boolean}>({});
  const [showErrorToast, setShowErrorToast] = useState(false);
  const [errorToastMessage, setErrorToastMessage] = useState('');

  const location = useLocation();
  const search = new URLSearchParams(location.search);
  const isManager = search.get('manager') === 'true';
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    loadAvailabilityForMonth(current);
    if (isManager) {
      carregarClientes();
      setVeiculos([]);
    } else {
      loadVeiculos();
    }
    
    if (!isManager && user) {
      setClientName(user.nome || '');
      setClientPhone(user.telefone || '');
    }
  }, [current, isManager, user]);

  const loadVeiculos = async (clienteId?: number) => {
    try {
      let vs: any[] = [];
      if (isManager) {
        if (clienteId) vs = await veiculoService.listarPorCliente(clienteId);
        else vs = [];
      } else {
        vs = await veiculoService.listarMeusVeiculos();
      }
      setVeiculos(vs || []);
    } catch (err) {
      setVeiculos([]);
    }
  };

  const carregarClientes = async () => {
    try {
      const cs = await clienteService.listarClientes();
      setClientes(Array.isArray(cs) ? cs : []);
    } catch (err) {
      setClientes([]);
    }
  };

  const loadAvailabilityForMonth = async (date: Date) => {
    const start = new Date(date.getFullYear(), date.getMonth(), 1);
    const end = new Date(date.getFullYear(), date.getMonth()+1, 0);
    try {
      const resp = await agendamentoService.availability(formatDate(start), formatDate(end));
      const map: Record<string, number> = {};
      resp.forEach(r => map[r.date] = r.count);
      setAvailability(map);
    } catch (err) {
      setAvailability({});
    }
  };

  const prevMonth = () => setCurrent(new Date(current.getFullYear(), current.getMonth()-1, 1));
  const nextMonth = () => setCurrent(new Date(current.getFullYear(), current.getMonth()+1, 1));

  const daysInMonth = (y:number,m:number) => new Date(y,m+1,0).getDate();

  const selectDay = (d:number) => {
    const dt = new Date(current.getFullYear(), current.getMonth(), d);
    const iso = formatDate(dt);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    dt.setHours(0, 0, 0, 0);
    const isPastOrToday = dt <= today;
    const isWeekend = dt.getDay()===0 || dt.getDay()===6;
    const cnt = availability[iso] || 0;
    if (isPastOrToday) return;
    if (isWeekend) return;
    if (cnt >= 5) return;
    setSelectedDate(dt);
    setSelectedTime(null);
    setMessage('');
    setFieldErrors({});
    setStep('time');
  };

  const submit = async () => {
    setTouched({serviceType: true, selectedCliente: true, selectedVeiculo: true});
    
    const errors: {[key: string]: string} = {};
    if (!selectedDate) errors.selectedDate = 'Selecione uma data';
    if (!selectedTime) errors.selectedTime = 'Selecione um horário';
    if (!selectedVeiculo) errors.selectedVeiculo = 'Selecione um veículo';
    if (!serviceType) errors.serviceType = 'Informe o tipo de serviço';
    if (isManager && !selectedCliente) errors.selectedCliente = 'Selecione um cliente';
    
    setFieldErrors(errors);
    
    if (Object.keys(errors).length > 0) {
      setErrorToastMessage('Preencha todos os campos obrigatórios');
      setShowErrorToast(true);
      return;
    }
    
    setLoading(true); setMessage('');
    try {
        if (!selectedDate) {
          setErrorToastMessage('Data não foi selecionada');
          setShowErrorToast(true);
          return;
        }
        const localDate = formatDate(selectedDate);
        const payload: any = { veiculoId: selectedVeiculo, tipoServico: serviceType, dataAgendada: `${localDate}T${selectedTime}:00` };
      if (isManager) {
        payload.clienteId = selectedCliente;
        await agendamentoService.criarPorGerente(payload);
      } else {
        await agendamentoService.criar(payload);
      }
      loadAvailabilityForMonth(current);
      if (isManager || user?.role === 'GERENTE') {
        navigate('/agendamentos', { state: { success: 'Agendamento criado com sucesso' } });
      } else {
        navigate('/meus-agendamentos', { state: { success: 'Agendamento criado com sucesso' } });
      }
      return;
    } catch (err: any) {
      const errorMsg = err?.response?.data?.message || 'Erro ao criar agendamento';
      setErrorToastMessage(errorMsg);
      setShowErrorToast(true);
      
      if (err?.response?.data?.errors) {
        const backendErrors: {[key: string]: string} = {};
        Object.keys(err.response.data.errors).forEach(field => {
          backendErrors[field] = err.response.data.errors[field];
        });
        setFieldErrors({...fieldErrors, ...backendErrors});
      }
    } finally { setLoading(false); }
  };


  const nextToDate = () => {
    setTouched({...touched, serviceType: true});
    if (isManager) {
      setTouched({...touched, serviceType: true, selectedCliente: true});
    }
    
    const errors: {[key: string]: string} = {};
    if (!serviceType) errors.serviceType = 'Por favor, selecione um serviço';
    if (isManager && !selectedCliente) errors.selectedCliente = 'Por favor, selecione um cliente';
    
    setFieldErrors(errors);
    
    if (Object.keys(errors).length > 0) {
      setMessage('Preencha todos os campos obrigatórios');
      return;
    }
    
    setMessage('');
    setStep('date');
  };

  const validateConfirmStep = () => {
    setTouched({...touched, selectedVeiculo: true});
    const errors: {[key: string]: string} = {};
    if (!selectedVeiculo) errors.selectedVeiculo = 'Por favor, selecione um veículo';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const back = () => {
    if (step === 'confirm') setStep('time');
    else if (step === 'time') setStep('date');
    else if (step === 'date') setStep('service');
  };

  const renderCalendar = () => {
    const y = current.getFullYear();
    const m = current.getMonth();
    const first = new Date(y,m,1).getDay();
    const total = daysInMonth(y,m);
    const weeks: Array<Array<number|null>> = [];
    let week: Array<number|null> = new Array(7).fill(null);
    let day = 1;
    for (let i=0;i<first;i++) week[i]=null;
    for (let i=first;i<7;i++) { week[i]=day++; }
    weeks.push(week);
    while (day<=total) {
      week = new Array(7).fill(null);
      for (let i=0;i<7 && day<=total;i++) week[i]=day++;
      weeks.push(week);
    }

    return (
      <table className={styles.calendar}>
        <thead>
          <tr>
            <th>Dom</th><th>Seg</th><th>Ter</th><th>Qua</th><th>Qui</th><th>Sex</th><th>Sáb</th>
          </tr>
        </thead>
        <tbody>
          {weeks.map((w, idx) => (
            <tr key={idx}>
              {w.map((d, i) => {
                if (!d) return <td key={i} className={styles.disabled}></td>;
                const dt = new Date(y,m,d);
                const iso = formatDate(dt);
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                dt.setHours(0, 0, 0, 0);
                const isPastOrToday = dt <= today;
                const cnt = availability[iso] || 0;
                const isWeekend = dt.getDay()===0 || dt.getDay()===6;
                const isToday = formatDate(dt)===formatDate(new Date());
                const isSelected = selectedDate && formatDate(selectedDate)===iso;
                const cls = [styles.day];
                if (isPastOrToday) cls.push(styles.past);
                else if (isWeekend) cls.push(styles.weekend);
                else if (cnt>=5) cls.push(styles.booked);
                else cls.push(styles.available);
                if (isToday) cls.push(styles.today);
                if (isSelected) cls.push(styles.selected);
                return <td key={i} className={cls.join(' ')} onClick={() => selectDay(d)}>{d}<div className={styles.count}>{cnt}/5</div></td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    );
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.card}>
        <header className={styles.header}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
            <div>
              <h2>Agendamento de Serviços</h2>
              <p className={styles.subtitle}>Escolha o serviço, data e horário que melhor se adequa à sua agenda</p>
            </div>
            <div>
              {step !== 'service' && <button className={styles.backBtn} onClick={back}>&larr; Voltar</button>}
            </div>
          </div>
        </header>

        <div className={styles.content}>
          
          {step === 'service' && (
            <div className={styles.step}>
              <div className={styles.stepTitle}>
                <div className={styles.stepNumber}>1</div>
                <span>Selecione o tipo de serviço</span>
              </div>

              <div className={styles.serviceContainer}>
                <select 
                  className={`${styles.serviceSelect} ${fieldErrors.serviceType && touched.serviceType ? styles.errorInput : ''}`}
                  value={serviceType} 
                  onChange={e=>{ setServiceType(e.target.value); setFieldErrors({...fieldErrors, serviceType: ''}); }}
                  onBlur={() => setTouched({...touched, serviceType: true})}
                >
                  <option value="">Selecione um serviço</option>
                  <option value="manutencao-preventiva">Manutenção Preventiva</option>
                  <option value="revisao-completa">Revisão Completa</option>
                  <option value="troca-oleo">Troca de Óleo</option>
                  <option value="alinhamento-balanceamento">Alinhamento e Balanceamento</option>
                  <option value="freios">Serviço de Freios</option>
                  <option value="suspensao">Suspensão</option>
                  <option value="diagnostico">Diagnóstico Eletrônico</option>
                </select>
                {fieldErrors.serviceType && touched.serviceType && (
                  <div className={styles.errorMessage}>{fieldErrors.serviceType}</div>
                )}

                {isManager && (
                  <div style={{marginTop:12}}>
                    <label style={{display:'block',marginBottom:6,color:'#475569',fontWeight:600}}>Cliente *</label>
                    <select 
                      className={`${styles.serviceSelect} ${fieldErrors.selectedCliente && touched.selectedCliente ? styles.errorInput : ''}`}
                      value={selectedCliente||''} 
                      onChange={(e)=>{ 
                        const id = e.target.value ? Number(e.target.value) : undefined; 
                        setSelectedCliente(id); 
                        if (id) loadVeiculos(id);
                        setFieldErrors({...fieldErrors, selectedCliente: ''});
                      }}
                      onBlur={() => setTouched({...touched, selectedCliente: true})}
                    >
                      <option value="">Selecione um cliente</option>
                      {clientes.map(c=> <option key={c.id} value={c.id}>{c.nome} — {c.email}</option>)}
                    </select>
                    {fieldErrors.selectedCliente && touched.selectedCliente && (
                      <div className={styles.errorMessage}>{fieldErrors.selectedCliente}</div>
                    )}
                  </div>
                )}

                <div style={{marginTop:15}}>
                  <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={nextToDate}>Continuar para Data</button>
                </div>
              </div>
            </div>
          )}

          
          {step === 'date' && (
            <div className={styles.step}>
              <div className={styles.stepTitle}>
                <div className={styles.stepNumber}>2</div>
                <span>Selecione uma data</span>
              </div>

              <div className={styles.calendarContainer}>
                <div className={styles.monthNavigation}>
                  <button className={styles.navBtn} onClick={prevMonth}>&lt;</button>
                  <div className={styles.monthYear}>{current.toLocaleString('pt-BR',{month:'long', year:'numeric'})}</div>
                  <button className={styles.navBtn} onClick={nextMonth}>&gt;</button>
                </div>
                {renderCalendar()}
              </div>
            </div>
          )}

          
          {step === 'time' && (
            <div className={styles.step}>
              <div className={styles.stepTitle}>
                <div className={styles.stepNumber}>3</div>
                <span>Selecione um horário</span>
              </div>

              <div className={styles.confirmation}>
                <div className={styles.appointmentDetails}>Data selecionada: <strong>{selectedDate ? selectedDate.toLocaleDateString() : '-'}</strong></div>
                <div className={styles.timeSlots}>
                  {TIMES.map(t=>{
                    const disabled = !selectedDate || (availability[formatDate(selectedDate)]||0) >=5;
                    const cls = [styles.timeSlot];
                    if (selectedTime===t) cls.push(styles.selected);
                    if (disabled) cls.push(styles.booked);
                    return <div key={t} className={cls.join(' ')} onClick={() => { if (!disabled){ setSelectedTime(t); setTimeout(()=>setStep('confirm'), 300); } }}>{t}</div>;
                  })}
                </div>
              </div>
            </div>
          )}

          
          {step === 'confirm' && (
            <div className={styles.step}>
              <div className={styles.stepTitle}>
                <div className={styles.stepNumber}>4</div>
                <span>Confirme seu agendamento</span>
              </div>

              <div className={styles.confirmation}>
                <div className={styles.appointmentDetails}>
                  <div className={styles.detailItem}><div className={styles.detailLabel}>Serviço:</div><div>{serviceType || '-'}</div></div>
                  <div className={styles.detailItem}><div className={styles.detailLabel}>Data:</div><div>{selectedDate ? selectedDate.toLocaleDateString() : '-'}</div></div>
                  <div className={styles.detailItem}><div className={styles.detailLabel}>Horário:</div><div>{selectedTime || '-'}</div></div>
                </div>

                <div className={styles.formGroup}>
                  <label>Veículo *</label>
                  <select 
                    className={fieldErrors.selectedVeiculo && touched.selectedVeiculo ? styles.errorInput : ''}
                    value={selectedVeiculo||''} 
                    onChange={(e)=>{ 
                      setSelectedVeiculo(e.target.value?Number(e.target.value):undefined);
                      setFieldErrors({...fieldErrors, selectedVeiculo: ''});
                    }}
                    onBlur={() => setTouched({...touched, selectedVeiculo: true})}
                  >
                    <option value="">Selecione um veículo</option>
                    {veiculos.map(v=> <option key={v.id} value={v.id}>{v.placa} — {v.marca} {v.modelo}</option>)}
                  </select>
                  {fieldErrors.selectedVeiculo && touched.selectedVeiculo && (
                    <div className={styles.errorMessage}>{fieldErrors.selectedVeiculo}</div>
                  )}
                </div>

                {!isManager && (
                  <>
                    <div className={styles.formGroup}>
                      <label>Seu nome</label>
                      <input value={clientName} readOnly />
                    </div>
                    <div className={styles.formGroup}>
                      <label>Telefone</label>
                      <input value={clientPhone} readOnly />
                    </div>
                  </>
                )}

                <div style={{marginTop:12}}>
                  <button 
                    className={`${styles.btn} ${styles.btnPrimary}`} 
                    onClick={() => { if (validateConfirmStep()) submit(); }} 
                    disabled={loading}
                  >
                    {loading ? 'Agendando...' : 'Confirmar Agendamento'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <ToastContainer position="top-end" className="p-3" style={{ zIndex: 9999 }}>
        <Toast show={showErrorToast} onClose={() => setShowErrorToast(false)} autohide delay={6000} bg="danger">
          <Toast.Header>
            <strong className="me-auto">Erro</strong>
          </Toast.Header>
          <Toast.Body className="text-white">{errorToastMessage}</Toast.Body>
        </Toast>
      </ToastContainer>
    </div>
  );
};

export default Agendar;
