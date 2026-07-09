/**
 * Composant de protection des routes.
 * Redirige vers /login si l'utilisateur n'est pas connecté.
 * Redirige vers /planning si l'utilisateur n'a pas le rôle requis.
 */

import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { getSession, Role } from '@/store/sgs-store';

interface ProtectedRouteProps {
  children: React.ReactNode;
  roles?: Role[]; // Si fourni, seuls ces rôles ont accès
}

export function ProtectedRoute({ children, roles }: ProtectedRouteProps) {
  const [, navigate] = useLocation();
  const session = getSession();

  useEffect(() => {
    if (!session) {
      // Pas de session → redirection vers la page de connexion
      navigate('/login');
      return;
    }
    if (roles && !roles.includes(session.role)) {
      // Rôle non autorisé → redirection vers le planning
      navigate('/planning');
    }
  }, [session, roles, navigate]);

  if (!session) return null;
  if (roles && !roles.includes(session.role)) return null;

  return <>{children}</>;
}
