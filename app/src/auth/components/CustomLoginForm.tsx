/**
 * Formulario de login personalizado que redirige a /auth-redirect después del login exitoso
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from 'wasp/client/auth';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Link as WaspRouterLink, routes } from 'wasp/client/router';

export function CustomLoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      await login({ email, password });
      // Redirige a /auth-redirect para procesamiento
      navigate('/auth-redirect', { replace: true });
    } catch (err: any) {
      setError(err?.message || 'Error al iniciar sesión');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            name="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={isLoading}
            placeholder="tu@email.com"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Contraseña</Label>
          <Input
            id="password"
            type="password"
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={isLoading}
            placeholder="••••••••"
          />
        </div>

        {error && (
          <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
            {error}
          </div>
        )}

        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? 'Iniciando sesión...' : 'Iniciar sesión'}
        </Button>
      </form>

      <div className="mt-4 space-y-2 text-sm text-center">
        <div>
          <span className="text-muted-foreground">¿No tienes una cuenta? </span>
          <WaspRouterLink to={routes.SignupRoute.to} className="text-primary hover:underline">
            Regístrate
          </WaspRouterLink>
        </div>
        <div>
          <WaspRouterLink 
            to={routes.RequestPasswordResetRoute.to} 
            className="text-primary hover:underline"
          >
            ¿Olvidaste tu contraseña?
          </WaspRouterLink>
        </div>
      </div>
    </div>
  );
}

