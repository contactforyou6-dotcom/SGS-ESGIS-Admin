/**
 * SGS ESGIS v2.0 — Composant racine
 * Initialise le store, configure le routeur et les routes protégées.
 */

import { useState, useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Toaster } from '@/components/ui/toaster';
import { Route, Switch, Router as WouterRouter, useLocation } from 'wouter';
import { initialiserStore, getSession } from '@/store/sgs-store';
import { Navbar } from '@/components/Navbar';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { PlanningPage } from '@/pages/PlanningPage';
import { HistoryPage } from '@/pages/HistoryPage';
import { AdminPage } from '@/pages/AdminPage';
import { SallesPage } from '@/pages/SallesPage';
import NotFound from '@/pages/not-found';

const queryClient = new QueryClient();

// ── Redirection racine sans setState-during-render ──
function RootRedirect({ session }: { session: ReturnType<typeof getSession> }) {
  const [, navigate] = useLocation();
  useEffect(() => {
    navigate(session ? '/planning' : '/login', { replace: true });
  }, [session, navigate]);
  return null;
}

// ── Composant interne qui gère la session et le rendu ──
function AppRoutes() {
  const [session, setSession] = useState(() => getSession());
  const [, navigate] = useLocation();

  // Callback déclenché lors des changements de session (login/logout)
  const handleSessionChange = () => {
    setSession(getSession());
  };

  return (
    <>
      <Navbar onSessionChange={handleSessionChange} />

      <Switch>
        {/* Page d'accueil : redirige selon l'état de session */}
        <Route path="/">
          <RootRedirect session={session} />
        </Route>

        {/* Authentification */}
        <Route path="/login">
          <LoginPage onSessionChange={handleSessionChange} />
        </Route>
        <Route path="/register">
          <RegisterPage />
        </Route>

        {/* Planning — accessible à tous (connectés ou non) */}
        <Route path="/planning">
          <PlanningPage />
        </Route>

        {/* Historique — connexion requise */}
        <Route path="/historique">
          <ProtectedRoute>
            <HistoryPage />
          </ProtectedRoute>
        </Route>

        {/* Salles — connexion requise */}
        <Route path="/salles">
          <ProtectedRoute roles={['admin', 'enseignant']}>
            <SallesPage />
          </ProtectedRoute>
        </Route>

        {/* Administration — admin uniquement */}
        <Route path="/admin">
          <ProtectedRoute roles={['admin']}>
            <AdminPage />
          </ProtectedRoute>
        </Route>

        {/* 404 */}
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

function App() {
  // Initialisation du store au démarrage de l'application
  useEffect(() => {
    initialiserStore();
  }, []);

  const base = import.meta.env.BASE_URL.replace(/\/$/, '');

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={base}>
          <AppRoutes />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
