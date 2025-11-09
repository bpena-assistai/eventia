/**
 * Layout para usuarios autenticados
 * Incluye sidebar de navegación y navbar superior
 */

import React from 'react';
import { Outlet } from 'react-router-dom';
import { UnifiedHeader } from '../components/UnifiedHeader';
import { demoNavigationitems } from '../client/components/NavBar/constants';
import { Sidebar } from './Sidebar';

interface AuthenticatedLayoutProps {
  children?: React.ReactNode;
}

export function AuthenticatedLayout({ children }: AuthenticatedLayoutProps) {
  return (
    <div className="flex flex-col max-h-screen overflow-hidden bg-background text-foreground">
      <UnifiedHeader navigationItems={demoNavigationitems} variant='app' />
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar fijo */}
        <Sidebar className="w-64 flex-shrink-0" />
        <div className="flex-1 flex flex-col overflow-hidden">
          <main className="flex-1 overflow-y-auto">
            {children || <Outlet />}
          </main>
        </div>
      </div>
    </div>
  );
}

