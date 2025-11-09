/**
 * Sidebar para navegación del workspace de Eventia
 */

import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Calendar,
  Ticket,
  QrCode,
  Settings
} from 'lucide-react';
import { routes } from 'wasp/client/router';

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className = '' }: SidebarProps) {
  const location = useLocation();
  
  const navigationItems = [
    {
      name: 'Dashboard',
      href: routes.DashboardRoute.to,
      icon: LayoutDashboard,
    },
    {
      name: 'Mis Eventos',
      href: routes.EventsListRoute.to,
      icon: Calendar,
    },
    {
      name: 'Mis Entradas',
      href: routes.MyTicketsRoute.to,
      icon: Ticket,
    },
    {
      name: 'Check-in',
      href: '/check-in',
      icon: QrCode,
    },
  ];

  // Función para determinar si un elemento está activo
  const isActive = (href: string) => {
    if (href === '/check-in') {
      return location.pathname.startsWith('/check-in/');
    }
    return location.pathname === href || location.pathname.startsWith(`${href}/`);
  };

  return (
    <div className={`bg-card border-r border-border flex flex-col h-full ${className}`}>
      <div className="flex flex-col h-full">
        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                  active
                    ? 'bg-primary text-primary-foreground'
                    : 'text-foreground hover:bg-accent hover:text-accent-foreground'
                }`}
              >
                <Icon className="h-5 w-5 mr-3" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-4 py-4 border-t border-border flex-shrink-0">
          <div className="text-xs text-muted-foreground text-center">
            <p>Eventia</p>
          </div>
        </div>
      </div>
    </div>
  );
}

