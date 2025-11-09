/**
 * Página de redirección post-autenticación
 * Evalúa el estado del usuario y redirige al destino apropiado
 */

import { useEffect } from 'react';
import { usePostAuthRedirect } from './hooks/usePostAuthRedirect';
import { useAuth } from 'wasp/client/auth';
import { routes } from 'wasp/client/router';

export default function PostAuthRedirect() {
  const { data: user } = useAuth();
  const {
    isLoading,
    shouldRedirectToEmailVerification,
    shouldRedirectToDashboard,
  } = usePostAuthRedirect();

  useEffect(() => {
    if (isLoading) {
      return;
    }

    if (!user) {
      // Si no hay usuario, redirigir a login
      window.location.href = routes.LoginRoute.to;
      return;
    }

    // Verificar email primero
    if (shouldRedirectToEmailVerification) {
      window.location.href = routes.EmailVerificationRoute.to;
      return;
    }

    // Si todo está bien, redirigir al dashboard
    if (shouldRedirectToDashboard) {
      window.location.href = routes.DashboardRoute.to;
      return;
    }
  }, [isLoading, user, shouldRedirectToEmailVerification, shouldRedirectToDashboard]);

  // Mostrar spinner mientras se procesa la redirección
  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
        <p className="text-muted-foreground">Redirigiendo...</p>
      </div>
    </div>
  );
}

