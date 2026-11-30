import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import Dock from './components/Dock';
import { PageTransition, ScrollProgress } from './components/Motion';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import Destinations from './pages/Destinations';
import Regions from './pages/Regions';
import Tours from './pages/Tours';
import Hotels from './pages/Hotels';
import Booking from './pages/Booking';
import Gallery from './pages/Gallery';
import About from './pages/About';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';
import { SessionProvider } from './state/session';

/** Scrolls to #hash targets after navigation (top-of-page reset happens once the exit animation completes). */
function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const id = window.setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 350);
    return () => window.clearTimeout(id);
  }, [pathname, hash]);
  return null;
}

function AnimatedRoutes() {
  const location = useLocation();
  const P = (el: React.ReactNode) => <PageTransition>{el}</PageTransition>;
  return (
    <AnimatePresence mode="wait" initial={false} onExitComplete={() => { if (!window.location.hash) window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior }); }}>
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={P(<Home />)} />
        <Route path="/destinations" element={P(<Destinations />)} />
        <Route path="/regions" element={P(<Regions />)} />
        <Route path="/tours" element={P(<Tours />)} />
        <Route path="/hotels" element={P(<Hotels />)} />
        <Route path="/booking" element={P(<Booking />)} />
        <Route path="/gallery" element={P(<Gallery />)} />
        <Route path="/about" element={P(<About />)} />
        <Route path="/contact" element={P(<Contact />)} />
        <Route path="*" element={P(<NotFound />)} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <SessionProvider>
          <ScrollManager />
          <ScrollProgress />
          <div className="flex min-h-screen flex-col">
            <Header />
            <main id="main" className="flex-1">
              <AnimatedRoutes />
            </main>
            <Footer />
          </div>
          <Dock />
        </SessionProvider>
      </MotionConfig>
    </BrowserRouter>
  );
}
