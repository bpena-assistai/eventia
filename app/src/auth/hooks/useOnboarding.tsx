/**
 * Hook para determinar el estado del onboarding del usuario
 * Adaptado para Eventia (sin workspaces, solo verificación de email)
 */

import { useEffect, useState } from 'react';
import { useAuth } from 'wasp/client/auth';

export interface OnboardingState {
  isCompleted: boolean;
  isLoading: boolean;
  needsOnboarding: boolean;
}

export function useOnboarding(): OnboardingState {
  const { data: user, isLoading: isAuthLoading } = useAuth();
  const [isCompleted, setIsCompleted] = useState(false);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isAuthLoading) {
      setIsLoading(true);
      return;
    }

    if (!user) {
      setIsLoading(false);
      setIsCompleted(false);
      setNeedsOnboarding(false);
      return;
    }

    // En Eventia, el onboarding se considera completado si:
    // 1. El email está verificado
    const isEmailVerified = user.identities?.email?.isEmailVerified ?? false;

    if (!isEmailVerified) {
      // Usuario necesita verificar su email
      setNeedsOnboarding(true);
      setIsCompleted(false);
    } else {
      // Email verificado = onboarding completado
      setNeedsOnboarding(false);
      setIsCompleted(true);
    }

    setIsLoading(false);
  }, [user, isAuthLoading]);

  return { isCompleted, isLoading, needsOnboarding };
}

