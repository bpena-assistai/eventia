/**
 * Hook para determinar a dónde redirigir después del login
 * Usa useOnboarding para evaluar el estado del usuario
 */

import { useOnboarding, OnboardingState } from './useOnboarding';
import { useAuth } from 'wasp/client/auth';

export interface PostAuthRedirectState extends OnboardingState {
  shouldRedirectToEmailVerification: boolean;
  shouldRedirectToDashboard: boolean;
}

export function usePostAuthRedirect(): PostAuthRedirectState {
  const { data: user, isLoading: isAuthLoading } = useAuth();
  const { isCompleted, isLoading: isOnboardingLoading, needsOnboarding } = useOnboarding();

  const isLoading = isAuthLoading || isOnboardingLoading;

  // Determinar destinos de redirección
  const shouldRedirectToEmailVerification = 
    !isLoading && 
    user !== null && 
    user !== undefined &&
    !(user.identities?.email?.isEmailVerified ?? false);

  const shouldRedirectToDashboard = 
    !isLoading && 
    user !== null && 
    user !== undefined &&
    (user.identities?.email?.isEmailVerified ?? false) && 
    (isCompleted ?? false) && 
    !(needsOnboarding ?? false);

  return {
    isCompleted: isCompleted ?? false,
    isLoading,
    needsOnboarding: needsOnboarding ?? false,
    shouldRedirectToEmailVerification: shouldRedirectToEmailVerification ?? false,
    shouldRedirectToDashboard: shouldRedirectToDashboard ?? false,
  };
}

