/**
 * Header unificado para toda la aplicación
 * Se adapta automáticamente al contexto (landing, auth, autenticado)
 */

import { LogIn, Menu } from 'lucide-react';
import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import { Link as ReactRouterLink, useLocation } from 'react-router-dom';
import { useAuth } from 'wasp/client/auth';
import { Link as WaspRouterLink, routes } from 'wasp/client/router';
import { Button } from './ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from './ui/sheet';
import { cn } from '../lib/utils';
import { throttleWithTrailingInvocation } from '../shared/utils';
import { UserDropdown } from '../user/UserDropdown';
import { UserMenuItems } from '../user/UserMenuItems';
import DarkModeSwitcher from '../client/components/DarkModeSwitcher';
import type { NavigationItem } from '../client/components/NavBar/NavBar';

interface UnifiedHeaderProps {
  navigationItems?: NavigationItem[];
  variant?: 'landing' | 'auth' | 'app';
  showScrollEffect?: boolean;
}

export function UnifiedHeader({ 
  navigationItems = [], 
  variant = 'app',
  showScrollEffect = true 
}: UnifiedHeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const { data: user, isLoading: isUserLoading } = useAuth();

  // Determinar variante automáticamente si no se especifica
  const actualVariant = variant === 'app' 
    ? (location.pathname === routes.LandingPageRoute.build() ? 'landing' : 
       (user ? 'app' : 'auth'))
    : variant;

  useEffect(() => {
    if (!showScrollEffect) return;
    
    const throttledHandler = throttleWithTrailingInvocation(() => {
      setIsScrolled(window.scrollY > 0);
    }, 50);

    window.addEventListener('scroll', throttledHandler);

    return () => {
      window.removeEventListener('scroll', throttledHandler);
      throttledHandler.cancel();
    };
  }, [showScrollEffect]);

  // Estilos según variante
  const headerStyles = {
    landing: {
      container: 'fixed top-0 w-full bg-background/80 backdrop-blur-md border-b border-border z-50',
      nav: 'container mx-auto px-4 h-16 flex items-center justify-between',
      logoSize: 'h-8 w-8',
      logoText: 'text-xl',
    },
    auth: {
      container: 'sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border',
      nav: 'container mx-auto px-4 h-16 flex items-center justify-between',
      logoSize: 'h-8 w-8',
      logoText: 'text-xl',
    },
    app: {
      container: cn('sticky top-0 z-50 transition-all duration-300', isScrolled && 'top-4'),
      nav: cn('transition-all duration-300', {
        'mx-4 md:mx-20 pr-2 lg:pr-0 rounded-full shadow-lg bg-background/90 backdrop-blur-lg border border-border': isScrolled,
        'mx-0 bg-background/80 backdrop-blur-lg border-b border-border': !isScrolled,
      }),
      logoSize: cn('transition-all duration-500', {
        'size-8': !isScrolled,
        'size-7': isScrolled,
      }),
      logoText: cn('font-semibold leading-6 text-foreground transition-all duration-300', {
        'ml-2 text-sm': !isScrolled,
        'ml-2 text-xs': isScrolled,
      }),
    },
  };

  const styles = headerStyles[actualVariant];

  return (
    <header className={styles.container}>
      <div className={actualVariant === 'app' ? styles.nav : ''}>
        <nav
          className={actualVariant === 'app' 
            ? cn('flex items-center justify-between transition-all duration-300', {
                'p-3 lg:px-6': isScrolled,
                'p-6 lg:px-8': !isScrolled,
              })
            : styles.nav}
          aria-label='Global'
        >
          {/* Logo y nombre */}
          <div className='flex items-center gap-6'>
            <WaspRouterLink
              to={routes.LandingPageRoute.to}
              className='flex items-center text-foreground duration-300 ease-in-out hover:text-primary transition-colors'
            >
              <div className={cn('bg-gradient-primary rounded-lg flex items-center justify-center', styles.logoSize)}>
                <span className='text-white font-bold text-lg'>E</span>
              </div>
              <span className={cn('font-bold', styles.logoText)}>
                Eventia
              </span>
            </WaspRouterLink>

            {/* Navegación desktop (solo si hay items y no es landing) */}
            {actualVariant !== 'landing' && navigationItems.length > 0 && (
              <ul className='hidden lg:flex items-center gap-6 ml-4'>
                {renderNavigationItems(navigationItems)}
              </ul>
            )}

            {/* Navegación landing (enlaces a secciones) */}
            {actualVariant === 'landing' && (
              <nav className='hidden md:flex gap-8'>
                <a href='#features' className='text-sm font-medium text-muted-foreground hover:text-foreground transition-colors'>
                  Características
                </a>
                <a href='#how-it-works' className='text-sm font-medium text-muted-foreground hover:text-foreground transition-colors'>
                  Cómo Funciona
                </a>
                <a href='#pricing' className='text-sm font-medium text-muted-foreground hover:text-foreground transition-colors'>
                  Precios
                </a>
              </nav>
            )}
          </div>

          {/* Menú móvil */}
          {actualVariant !== 'landing' && (
            <MobileMenu 
              navigationItems={navigationItems} 
              isScrolled={isScrolled}
              user={user}
              isUserLoading={isUserLoading}
            />
          )}

          {/* Acciones del usuario (derecha) */}
          <div className='hidden lg:flex lg:flex-1 gap-3 justify-end items-center'>
            <ul className='flex justify-center items-center gap-2 sm:gap-4'>
              <DarkModeSwitcher />
            </ul>
            
            {actualVariant === 'landing' ? (
              <div className='flex gap-3'>
                <Button variant='ghost' asChild>
                  <WaspRouterLink to={routes.LoginRoute.to}>Iniciar Sesión</WaspRouterLink>
                </Button>
                <Button className='bg-gradient-primary text-white hover:opacity-90' asChild>
                  <WaspRouterLink to={routes.SignupRoute.to}>Empezar Gratis</WaspRouterLink>
                </Button>
              </div>
            ) : isUserLoading ? null : !user ? (
              <WaspRouterLink
                to={routes.LoginRoute.to}
                className={cn('font-semibold leading-6 ml-3 transition-all duration-300', {
                  'text-sm': !isScrolled || actualVariant !== 'app',
                  'text-xs': isScrolled && actualVariant === 'app',
                })}
              >
                <div className='flex items-center duration-300 ease-in-out text-foreground hover:text-primary transition-colors'>
                  Iniciar Sesión{' '}
                  <LogIn
                    size={isScrolled && actualVariant === 'app' ? '1rem' : '1.1rem'}
                    className={cn('transition-all duration-300', {
                      'ml-1 mt-[0.1rem]': !isScrolled || actualVariant !== 'app',
                      'ml-1': isScrolled && actualVariant === 'app',
                    })}
                  />
                </div>
              </WaspRouterLink>
            ) : (
              <div className='ml-3 flex items-center'>
                <UserDropdown user={user} />
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}

function MobileMenu({
  navigationItems,
  isScrolled,
  user,
  isUserLoading,
}: {
  navigationItems: NavigationItem[];
  isScrolled: boolean;
  user: any;
  isUserLoading: boolean;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className='flex lg:hidden'>
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetTrigger asChild>
          <button
            type='button'
            className={cn(
              'inline-flex items-center justify-center rounded-md text-muted-foreground hover:text-muted hover:bg-accent transition-colors'
            )}
          >
            <span className='sr-only'>Open main menu</span>
            <Menu
              className={cn('transition-all duration-300', {
                'size-8 p-1': !isScrolled,
                'size-6 p-0.5': isScrolled,
              })}
              aria-hidden='true'
            />
          </button>
        </SheetTrigger>
        <SheetContent side='right' className='w-[300px] sm:w-[400px]'>
          <SheetHeader>
            <SheetTitle className='flex items-center'>
              <WaspRouterLink to={routes.LandingPageRoute.to}>
                <span className='sr-only'>Eventia</span>
                <div className='h-8 w-8 bg-gradient-primary rounded-lg flex items-center justify-center'>
                  <span className='text-white font-bold text-lg'>E</span>
                </div>
              </WaspRouterLink>
            </SheetTitle>
          </SheetHeader>
          <div className='mt-6 flow-root'>
            <div className='-my-6 divide-y divide-border'>
              <ul className='space-y-2 py-6'>{renderNavigationItems(navigationItems, setMobileMenuOpen)}</ul>
              <div className='py-6'>
                {isUserLoading ? null : !user ? (
                  <WaspRouterLink to={routes.LoginRoute.to}>
                    <div className='flex justify-end items-center duration-300 ease-in-out text-foreground hover:text-primary transition-colors'>
                      Iniciar Sesión <LogIn size='1.1rem' className='ml-1' />
                    </div>
                  </WaspRouterLink>
                ) : (
                  <ul className='space-y-2'>
                    <UserMenuItems user={user} onItemClick={() => setMobileMenuOpen(false)} />
                  </ul>
                )}
              </div>
              <div className='py-6'>
                <DarkModeSwitcher />
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

function renderNavigationItems(
  navigationItems: NavigationItem[],
  setMobileMenuOpen?: Dispatch<SetStateAction<boolean>>
) {
  const menuStyles = cn({
    'block rounded-lg px-3 py-2 text-sm font-medium leading-7 text-foreground hover:bg-accent hover:text-accent-foreground transition-colors':
      !!setMobileMenuOpen,
    'text-sm font-normal leading-6 text-foreground duration-300 ease-in-out hover:text-primary transition-colors':
      !setMobileMenuOpen,
  });

  return navigationItems.map((item) => {
    return (
      <li key={item.name}>
        <ReactRouterLink
          to={item.to}
          className={menuStyles}
          onClick={setMobileMenuOpen && (() => setMobileMenuOpen(false))}
          target={item.to.startsWith('http') ? '_blank' : undefined}
        >
          {item.name}
        </ReactRouterLink>
      </li>
    );
  });
}

