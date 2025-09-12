import React from 'react';
import Home from './pages/Home/Home';
import Layout from './components/layout/Layout';

const App: React.FC = () => {
  return (
    <Layout>
      <Home />
    </Layout>
  );
};

export default App;