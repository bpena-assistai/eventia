/**
 * Layout para usuarios no autenticados
 * Incluye navbar público sin sidebar
 */

import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { routes } from 'wasp/client/router';
import { UnifiedHeader } from '../components/UnifiedHeader';
import { marketingNavigationItems } from '../client/components/NavBar/constants';

interface PublicLayoutProps {
  children?: React.ReactNode;
}

export function PublicLayout({ children }: PublicLayoutProps) {
  const location = useLocation();
  
  // Determinar si es una página de auth
  const isAuthPage = [
    routes.LoginRoute.build(),
    routes.SignupRoute.build(),
    routes.RequestPasswordResetRoute.build(),
    routes.PasswordResetRoute.build(),
    routes.EmailVerificationRoute.build(),
  ].includes(location.pathname);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <UnifiedHeader 
        navigationItems={isAuthPage ? [] : marketingNavigationItems} 
        variant={isAuthPage ? 'auth' : 'app'}
      />
      <main>
        {children || <Outlet />}
      </main>
    </div>
  );
}

