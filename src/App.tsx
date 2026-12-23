import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Layout } from './components/Layout';
import { SalonProvider } from './context/SalonContext';
import { trackEvent } from './lib/analytics';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { GalleryPage } from './pages/GalleryPage';
import { HomePage } from './pages/HomePage';
import { LoginDeskPage } from './pages/LoginDeskPage';
import { MembershipsPage } from './pages/MembershipsPage';
import { ServicesPage } from './pages/ServicesPage';

function RouteTracker() {
  const { pathname } = useLocation();
  useEffect(() => {
    trackEvent('page_view', { page_path: pathname });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <SalonProvider>
      <BrowserRouter>
        <RouteTracker />
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/services/" element={<ServicesPage />} />
            <Route path="/memberships" element={<MembershipsPage />} />
            <Route path="/memberships/" element={<MembershipsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/about/" element={<AboutPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/gallery/" element={<GalleryPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/contact/" element={<ContactPage />} />
          </Route>
          <Route path="/login" element={<LoginDeskPage />} />
          <Route path="/login/" element={<LoginDeskPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </SalonProvider>
  );
}
