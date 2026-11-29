import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Overview from './pages/Overview';
import Architecture from './pages/Architecture';
import Topologies from './pages/Topologies';
import Workbench from './pages/Workbench';
import DataEtl from './pages/DataEtl';
import Governance from './pages/Governance';
import NotFound from './pages/NotFound';
import { SessionProvider } from './state/session';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <SessionProvider>
        <ScrollToTop />
        <div className="flex min-h-screen flex-col">
          <Header />
          <main id="main" className="flex-1">
            <Routes>
              <Route path="/" element={<Overview />} />
              <Route path="/architecture" element={<Architecture />} />
              <Route path="/topologies" element={<Topologies />} />
              <Route path="/workbench" element={<Workbench />} />
              <Route path="/data-etl" element={<DataEtl />} />
              <Route path="/governance" element={<Governance />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </SessionProvider>
    </BrowserRouter>
  );
}
