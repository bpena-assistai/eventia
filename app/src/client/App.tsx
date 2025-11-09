import { useEffect, useMemo } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useAuth } from 'wasp/client/auth';
import { routes } from 'wasp/client/router';
import './Main.css';
import { AuthenticatedLayout, PublicLayout } from '../layouts';
import CookieConsentBanner from './components/cookie-consent/Banner';

/**
 * Componente raíz de la aplicación
 * Maneja los layouts condicionales basados en autenticación
 */
export default function App() {
  const { data: user, isLoading } = useAuth();
  const location = useLocation();

  // Rutas públicas (sin autenticación)
  const publicRoutes = useMemo(() => [
    routes.LandingPageRoute.build(),
    routes.LoginRoute.build(),
    routes.SignupRoute.build(),
    routes.RequestPasswordResetRoute.build(),
    routes.PasswordResetRoute.build(),
    routes.EmailVerificationRoute.build(),
  ], []);

  // Rutas públicas de eventos (páginas públicas de eventos)
  const isPublicEventRoute = useMemo(() => {
    return location.pathname.startsWith('/e/');
  }, [location]);

  // Rutas de checkout y éxito de compra (públicas pero pueden requerir autenticación)
  const isPublicOrderRoute = useMemo(() => {
    return location.pathname.startsWith('/order/') && location.pathname.includes('/success');
  }, [location]);

  const isAdminDashboard = useMemo(() => {
    return location.pathname.startsWith('/admin');
  }, [location]);

  const isPublicRoute = useMemo(() => {
    return (
      publicRoutes.includes(location.pathname) ||
      isPublicEventRoute ||
      isPublicOrderRoute
    );
  }, [location.pathname, publicRoutes, isPublicEventRoute, isPublicOrderRoute]);

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '');
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView();
      }
    }
  }, [location]);

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando...</p>
        </div>
      </div>
    );
  }

  // Admin dashboard (sin layout especial)
  if (isAdminDashboard) {
    return (
      <>
        <div className='min-h-screen bg-background text-foreground'>
          <Outlet />
        </div>
        <CookieConsentBanner />
      </>
    );
  }

  // Usuario autenticado y ruta no pública → AuthenticatedLayout
  if (user && !isPublicRoute) {
    return (
      <>
        <AuthenticatedLayout>
          <Outlet />
        </AuthenticatedLayout>
        <CookieConsentBanner />
      </>
    );
  }

  // Usuario no autenticado o ruta pública → PublicLayout
  return (
    <>
      <PublicLayout>
        <Outlet />
      </PublicLayout>
      <CookieConsentBanner />
    </>
  );
}
