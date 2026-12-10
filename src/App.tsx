import React, { useEffect } from 'react';
import { RequireAuth } from './components/RequireAuth';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from 'react-router-dom';
import { ProjectProvider } from './context/ProjectContext';
import { LeadProvider } from './context/LeadContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { WhatsAppBot } from './components/WhatsAppBot';
import { Home } from './pages/Home';
import { Services } from './pages/Services';
import { Projects } from './pages/Projects';
import { ProjectDetail } from './pages/ProjectDetail';
import { VirtualFolder } from './pages/VirtualFolder';
import { Contact } from './pages/Contact';
import { AdminLogin } from './pages/AdminLogin';
import { AdminDashboard } from './pages/AdminDashboard';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const AppLayout: React.FC = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <div className="min-h-screen flex flex-col relative">
      {!isAdminRoute && <Navbar />}
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/servicios" element={<Services />} />
          <Route path="/proyectos" element={<Projects />} />
          <Route path="/proyectos/:id" element={<ProjectDetail />} />
          <Route path="/carpeta-virtual" element={<VirtualFolder />} />
          <Route path="/contacto" element={<Contact />} />
          <Route path="/admin" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<RequireAuth><AdminDashboard /></RequireAuth>} />
        </Routes>
      </div>
      {!isAdminRoute && <Footer />}
      {/* Botón flotante de WhatsApp con IA */}
      {!isAdminRoute && <WhatsAppBot />}
    </div>
  );
};

export function App() {
  return (
    <ProjectProvider>
      <LeadProvider>
        <Router>
          <ScrollToTop />
          <AppLayout />
        </Router>
      </LeadProvider>
    </ProjectProvider>
  );
}

export default App;