/**
 * Barre de navigation principale SGS-ESGIS v2.0
 * Adapte les liens affichés selon le rôle de l'utilisateur connecté.
 */

import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { getSession, detruireSession } from '@/store/sgs-store';
import { Menu, X, BookOpen, Calendar, History, LayoutDashboard, Building2, LogOut, LogIn } from 'lucide-react';

interface NavbarProps {
  onSessionChange: () => void;
}

export function Navbar({ onSessionChange }: NavbarProps) {
  const [menuOuvert, setMenuOuvert] = useState(false);
  const [location, navigate] = useLocation();
  const session = getSession();

  const seDeconnecter = () => {
    detruireSession();
    onSessionChange();
    navigate('/login');
    setMenuOuvert(false);
  };

  const lienActif = (chemin: string) =>
    location === chemin
      ? 'bg-yellow-400 text-blue-900 font-semibold'
      : 'text-white hover:bg-blue-700 hover:text-yellow-300';

  const liensNav = session
    ? [
        { chemin: '/planning', label: 'Planning', icone: <Calendar size={16} /> },
        { chemin: '/historique', label: 'Historique', icone: <History size={16} /> },
        ...(session.role === 'admin' || session.role === 'enseignant'
          ? [{ chemin: '/salles', label: 'Salles', icone: <Building2 size={16} /> }]
          : []),
        ...(session.role === 'admin'
          ? [{ chemin: '/admin', label: 'Administration', icone: <LayoutDashboard size={16} /> }]
          : []),
      ]
    : [];

  return (
    <nav className="bg-[#0D3B66] shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo + Titre */}
          <Link href={session ? '/planning' : '/login'} className="flex items-center gap-2 group">
            <div className="bg-yellow-400 rounded-lg p-1.5 group-hover:bg-yellow-300 transition-colors">
              <BookOpen size={20} className="text-blue-900" />
            </div>
            <div className="leading-tight">
              <div className="text-white font-bold text-sm sm:text-base">SGS ESGIS</div>
              <div className="text-yellow-400 text-xs hidden sm:block">Gestion des Salles v2.0</div>
            </div>
          </Link>

          {/* Navigation desktop */}
          <div className="hidden md:flex items-center gap-1">
            {liensNav.map((lien) => (
              <Link
                key={lien.chemin}
                href={lien.chemin}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-md text-sm transition-colors ${lienActif(lien.chemin)}`}
              >
                {lien.icone}
                {lien.label}
              </Link>
            ))}
          </div>

          {/* Utilisateur connecté / bouton connexion */}
          <div className="hidden md:flex items-center gap-3">
            {session ? (
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-white text-sm font-medium">{session.prenom} {session.nom}</div>
                  <div className="text-yellow-400 text-xs capitalize">{session.role} · {session.matricule}</div>
                </div>
                <button
                  onClick={seDeconnecter}
                  className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-md text-sm transition-colors"
                >
                  <LogOut size={15} />
                  Déconnexion
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-1.5 bg-yellow-400 hover:bg-yellow-300 text-blue-900 font-semibold px-4 py-2 rounded-md text-sm transition-colors"
              >
                <LogIn size={15} />
                Connexion
              </Link>
            )}
          </div>

          {/* Bouton menu mobile */}
          <button
            className="md:hidden text-white hover:text-yellow-400 transition-colors p-2"
            onClick={() => setMenuOuvert(!menuOuvert)}
          >
            {menuOuvert ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Menu mobile */}
      {menuOuvert && (
        <div className="md:hidden border-t border-blue-700 bg-[#0D3B66]">
          <div className="px-4 py-3 space-y-1">
            {liensNav.map((lien) => (
              <Link
                key={lien.chemin}
                href={lien.chemin}
                onClick={() => setMenuOuvert(false)}
                className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors ${lienActif(lien.chemin)}`}
              >
                {lien.icone}
                {lien.label}
              </Link>
            ))}

            {session ? (
              <div className="pt-2 border-t border-blue-700">
                <div className="text-white text-sm px-3 pb-2">
                  <span className="font-medium">{session.prenom} {session.nom}</span>
                  <span className="text-yellow-400 ml-2 text-xs capitalize">({session.role})</span>
                </div>
                <button
                  onClick={seDeconnecter}
                  className="flex items-center gap-2 w-full text-left bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-md text-sm transition-colors"
                >
                  <LogOut size={15} />
                  Se déconnecter
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setMenuOuvert(false)}
                className="flex items-center gap-2 bg-yellow-400 hover:bg-yellow-300 text-blue-900 font-semibold px-3 py-2 rounded-md text-sm transition-colors"
              >
                <LogIn size={15} />
                Connexion
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
