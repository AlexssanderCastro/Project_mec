import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute';
import Home from './pages/Home/Home';
import Login from './pages/Login/Login';
import Register from './pages/Register/Register';
import Dashboard from './pages/Dashboard/Dashboard';
import CadastroFuncionario from './pages/Dashboard/CadastroFuncionario';
import GestaoProdutos from './pages/Dashboard/GestaoProdutos';
import GestaoClientes from './pages/Dashboard/GestaoClientes';
import AgendamentosManager from './pages/Dashboard/AgendamentosManager';
const Agendar = React.lazy(() => import('./pages/Cliente/Agendar'));
import GestaoVeiculos from './pages/Dashboard/GestaoVeiculos';
import GestaoOrdens from './pages/Dashboard/GestaoOrdens';
import OrdemDetail from './pages/Dashboard/OrdemDetail';
import MeusServicos from './pages/Cliente/MeusServicos';
import MeusVeiculos from './pages/Cliente/MeusVeiculos';
import Perfil from './pages/Perfil/Perfil';
import MeusAgendamentos from './pages/Cliente/MeusAgendamentos';
import Layout from './components/layout/Layout';
import DashboardLayout from './components/layout/DashboardLayout';
import 'bootstrap/dist/css/bootstrap.min.css';
import '@fortawesome/fontawesome-free/css/all.min.css';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={
            <Layout>
              <Home />
            </Layout>
          } />
          
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route path="/dashboard" element={
            <ProtectedRoute allowedRoles={['GERENTE', 'MECANICO']}>
              <DashboardLayout>
                <Dashboard />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/funcionarios" element={
            <ProtectedRoute requiredRole="GERENTE">
              <DashboardLayout>
                <CadastroFuncionario />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/produtos" element={
            <ProtectedRoute requiredRole="GERENTE">
              <DashboardLayout>
                <GestaoProdutos />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/veiculos" element={
            <ProtectedRoute requiredRole="GERENTE">
              <DashboardLayout>
                <GestaoVeiculos />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/clientes" element={
            <ProtectedRoute requiredRole="GERENTE">
              <DashboardLayout>
                <GestaoClientes />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/agendamentos" element={
            <ProtectedRoute requiredRole="GERENTE">
              <DashboardLayout>
                <AgendamentosManager />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/ordens" element={
            <ProtectedRoute requiredRole="GERENTE">
              <DashboardLayout>
                <GestaoOrdens />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          {/* Alias route so Sidebar 'Serviços' (/servicos) works */}
          <Route path="/servicos" element={
            <ProtectedRoute requiredRole="GERENTE">
              <DashboardLayout>
                <GestaoOrdens />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/dashboard/ordens/:id" element={
            <ProtectedRoute requiredRole="GERENTE">
              <DashboardLayout>
                <OrdemDetail />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/meus-servicos" element={
            <ProtectedRoute>
              <DashboardLayout>
                <MeusServicos />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/meus-agendamentos" element={
            <ProtectedRoute allowedRoles={["CLIENTE"]}>
              <DashboardLayout>
                <MeusAgendamentos />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/meus-veiculos" element={
            <ProtectedRoute allowedRoles={['CLIENTE']}>
              <DashboardLayout>
                <MeusVeiculos />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/agendar" element={
            <ProtectedRoute allowedRoles={['CLIENTE','GERENTE']}>
              <DashboardLayout>
                <React.Suspense fallback={<div style={{padding:'2rem'}}>Carregando...</div>}>
                  <Agendar />
                </React.Suspense>
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/perfil" element={
            <ProtectedRoute>
              <DashboardLayout>
                <Perfil />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/unauthorized" element={
            <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
              <div className="text-center">
                <h1 className="display-1 text-danger">403</h1>
                <h2>Acesso Negado</h2>
                <p className="lead">Você não tem permissão para acessar esta página.</p>
                <a href="/dashboard" className="btn btn-primary">Voltar ao Dashboard</a>
              </div>
            </div>
          } />
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;