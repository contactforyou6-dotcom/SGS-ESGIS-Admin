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
import { Sidebar } from '@/components/Sidebar';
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
  const [location] = useLocation();

  // Callback déclenché lors des changements de session (login/logout)
  const handleSessionChange = () => {
    setSession(getSession());
  };

  const isAuthPage = location === '/login' || location === '/register';

  if (isAuthPage) {
    return (
      <Switch>
        <Route path="/login">
          <LoginPage onSessionChange={handleSessionChange} />
        </Route>
        <Route path="/register">
          <RegisterPage />
        </Route>
      </Switch>
    );
  }

  return (
    <div className="flex flex-col md:flex-row h-[100dvh] w-full overflow-hidden bg-background">
      <Sidebar onSessionChange={handleSessionChange} session={session} />
      
      <main className="flex-1 overflow-y-auto w-full relative">
        <Switch>
          <Route path="/">
            <RootRedirect session={session} />
          </Route>
          <Route path="/planning">
            <PlanningPage />
          </Route>
          <Route path="/historique">
            <ProtectedRoute>
              <HistoryPage />
            </ProtectedRoute>
          </Route>
          <Route path="/salles">
            <ProtectedRoute roles={['admin', 'enseignant']}>
              <SallesPage />
            </ProtectedRoute>
          </Route>
          <Route path="/admin">
            <ProtectedRoute roles={['admin']}>
              <AdminPage />
            </ProtectedRoute>
          </Route>
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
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
