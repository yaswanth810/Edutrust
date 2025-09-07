import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Web3Provider } from './contexts/Web3Context';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import IssueCertificate from './pages/IssueCertificate';
import VerifyCertificate from './pages/VerifyCertificate';
import Scholarships from './pages/Scholarships';
import PublicVerify from './pages/PublicVerify';
import NotFound from './pages/NotFound';

function App() {
  return (
    <Web3Provider>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/issue" element={<IssueCertificate />} />
            <Route path="/verify" element={<VerifyCertificate />} />
            <Route path="/scholarships" element={<Scholarships />} />
            <Route path="/public-verify" element={<PublicVerify />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>
    </Web3Provider>
  );
}

export default App;