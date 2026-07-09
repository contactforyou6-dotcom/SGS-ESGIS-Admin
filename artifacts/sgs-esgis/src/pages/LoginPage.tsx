/**
 * Page de connexion SGS-ESGIS v2.0
 * Authentification uniquement par Matricule + Mot de passe.
 */

import { useState } from 'react';
import { useLocation, Link } from 'wouter';
import { connecter } from '@/store/sgs-store';
import { BookOpen, AlertCircle, Eye, EyeOff } from 'lucide-react';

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
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center px-4 py-12">
      {/* Carte de connexion */}
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-[#0D3B66] rounded-2xl shadow-lg mb-4">
            <BookOpen size={32} className="text-yellow-400" />
          </div>
          <h1 className="text-2xl font-bold text-[#0D3B66]">SGS ESGIS v2.0</h1>
          <p className="text-gray-500 text-sm mt-1">Système de Gestion des Salles</p>
          <p className="text-gray-400 text-xs mt-0.5">Université ESGIS — Togo</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <h2 className="text-lg font-semibold text-gray-800 mb-6">Connexion</h2>

          {erreur && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm mb-5">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{erreur}</span>
            </div>
          )}

          <form onSubmit={soumettre} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">
                Numéro de matricule
              </label>
              <input
                type="text"
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Ex : M23-INF-048"
                value={matricule}
                onChange={e => { setMatricule(e.target.value); setErreur(''); }}
                autoFocus
                autoComplete="username"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">
                Mot de passe
              </label>
              <div className="relative">
                <input
                  type={afficherMDP ? 'text' : 'password'}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-10"
                  placeholder="Votre mot de passe"
                  value={motDePasse}
                  onChange={e => { setMotDePasse(e.target.value); setErreur(''); }}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setAfficherMDP(!afficherMDP)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {afficherMDP ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={chargement || !matricule || !motDePasse}
              className="w-full bg-[#0D3B66] hover:bg-blue-800 text-white font-semibold py-2.5 rounded-lg text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-2"
            >
              {chargement ? 'Connexion en cours...' : 'Se connecter'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Pas encore de compte ?{' '}
            <Link href="/register" className="text-[#0D3B66] font-semibold hover:underline">
              S'inscrire
            </Link>
          </p>
        </div>

        {/* Voir le planning sans connexion */}
        <p className="text-center text-xs text-gray-400 mt-4">
          <Link href="/planning" className="hover:text-gray-600 underline">
            Consulter le planning sans connexion →
          </Link>
        </p>
      </div>
    </div>
  );
}
