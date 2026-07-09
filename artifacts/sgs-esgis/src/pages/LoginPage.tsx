/**
 * Page de connexion SGS-ESGIS v2.0
 */

import { useState } from 'react';
import { useLocation, Link } from 'wouter';
import { connecter } from '@/store/sgs-store';
import { BookOpen, AlertCircle, Eye, EyeOff, Sparkles } from 'lucide-react';

interface LoginPageProps {
  onSessionChange: () => void;
}

export function LoginPage({ onSessionChange }: LoginPageProps) {
  const [, navigate] = useLocation();
  const [matricule, setMatricule] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [afficherMDP, setAfficherMDP] = useState(false);
  const [erreur, setErreur] = useState('');
  const [chargement, setChargement] = useState(false);

  const soumettre = (e: React.FormEvent) => {
    e.preventDefault();
    setChargement(true);
    setErreur('');
    const resultat = connecter(matricule.trim(), motDePasse);
    setChargement(false);
    if (resultat.succes) {
      onSessionChange();
      navigate('/planning');
    } else {
      setErreur(resultat.erreur || 'Erreur de connexion.');
    }
  };

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col md:flex-row">
      {/* Visual side */}
      <div className="hidden md:flex flex-1 relative bg-gradient-to-br from-primary via-[#63339F] to-secondary p-12 overflow-hidden items-center justify-center">
        {/* Abstract background elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-20 pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-accent blur-[120px]"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-[#3B1E6B] blur-[120px]"></div>
        </div>
        
        <div className="relative z-10 text-white max-w-lg">
          <div className="bg-white/10 backdrop-blur-md p-4 rounded-3xl inline-block mb-8 border border-white/20 shadow-xl">
            <BookOpen size={48} className="text-accent" />
          </div>
          <h1 className="text-5xl font-extrabold mb-6 leading-tight tracking-tight">
            Gérez le temps <br/>
            <span className="text-accent">avec précision.</span>
          </h1>
          <p className="text-xl text-white/80 leading-relaxed font-medium">
            Plateforme académique de gestion des espaces et des plannings. Conçue pour l'excellence de l'ESGIS Togo.
          </p>
          
          <div className="mt-12 flex items-center gap-4 bg-white/5 backdrop-blur-sm p-5 rounded-3xl border border-white/10 w-fit">
            <Sparkles size={28} className="text-accent" />
            <div className="text-sm">
              <div className="font-bold text-white text-base">Nouvelle version 2.0</div>
              <div className="text-white/60 font-medium">Interface optimisée et performances accrues.</div>
            </div>
          </div>
        </div>
      </div>

      {/* Form side */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 sm:p-12 bg-white relative">
        <div className="w-full max-w-md">
          {/* Mobile Header */}
          <div className="md:hidden text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-3xl shadow-xl shadow-primary/20 mb-4">
              <BookOpen size={32} className="text-accent" />
            </div>
            <h1 className="text-2xl font-extrabold text-foreground tracking-tight">SGS ESGIS v2.0</h1>
            <p className="text-muted-foreground font-medium mt-1">Université ESGIS — Togo</p>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-extrabold text-foreground mb-2 tracking-tight">Bienvenue</h2>
            <p className="text-muted-foreground font-medium text-base">Veuillez vous connecter à votre compte.</p>
          </div>

          {erreur && (
            <div className="flex items-start gap-3 bg-red-50 border border-red-100 text-red-700 rounded-2xl p-4 text-sm mb-6 animate-in fade-in slide-in-from-top-2">
              <AlertCircle size={20} className="shrink-0 text-red-500 mt-0.5" />
              <span className="font-semibold">{erreur}</span>
            </div>
          )}

          <form onSubmit={soumettre} className="space-y-5">
            <div className="space-y-2">
              <label className="block text-sm font-bold text-foreground">
                Numéro de matricule
              </label>
              <input
                type="text"
                className="w-full bg-background border-2 border-border/60 rounded-2xl px-4 py-4 text-sm font-semibold transition-all focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary placeholder:text-muted-foreground placeholder:font-medium"
                placeholder="Ex : M23-INF-048"
                value={matricule}
                onChange={e => { setMatricule(e.target.value); setErreur(''); }}
                autoFocus
                autoComplete="username"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-bold text-foreground">
                Mot de passe
              </label>
              <div className="relative">
                <input
                  type={afficherMDP ? 'text' : 'password'}
                  className="w-full bg-background border-2 border-border/60 rounded-2xl px-4 py-4 text-sm font-semibold transition-all focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary placeholder:text-muted-foreground placeholder:font-medium pr-12"
                  placeholder="••••••••"
                  value={motDePasse}
                  onChange={e => { setMotDePasse(e.target.value); setErreur(''); }}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setAfficherMDP(!afficherMDP)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1"
                >
                  {afficherMDP ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={chargement || !matricule || !motDePasse}
              className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-4 rounded-2xl text-base transition-all shadow-xl shadow-primary/25 disabled:opacity-50 disabled:shadow-none mt-6 hover:scale-[1.01] active:scale-[0.99]"
            >
              {chargement ? 'Connexion en cours...' : 'Se connecter'}
            </button>
          </form>

          <p className="text-center text-sm font-semibold text-muted-foreground mt-8">
            Pas encore de compte ?{' '}
            <Link href="/register" className="text-primary font-bold hover:underline decoration-2 underline-offset-4">
              S'inscrire
            </Link>
          </p>

          <div className="mt-12 text-center">
            <Link href="/planning" className="inline-flex items-center justify-center px-6 py-3.5 rounded-full bg-background border-2 border-border text-sm font-bold text-foreground hover:bg-muted transition-colors gap-2 group shadow-sm">
              <span>Consulter le planning sans connexion</span>
              <span className="group-hover:translate-x-1 transition-transform">→</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
