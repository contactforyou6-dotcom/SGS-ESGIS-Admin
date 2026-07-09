/**
 * Sidebar principale SGS-ESGIS v2.0
 */

import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { detruireSession } from '@/store/sgs-store';
import { Menu, X, BookOpen, Calendar, History, LayoutDashboard, Building2, LogOut, LogIn, ChevronRight } from 'lucide-react';

interface SidebarProps {
  onSessionChange: () => void;
  session: any;
}

export function Sidebar({ onSessionChange, session }: SidebarProps) {
  const [menuOuvert, setMenuOuvert] = useState(false);
  const [location, navigate] = useLocation();

  const seDeconnecter = () => {
    detruireSession();
    onSessionChange();
    navigate('/login');
    setMenuOuvert(false);
  };

  const lienActif = (chemin: string) => location === chemin;

  const liensNav = session
    ? [
        { chemin: '/planning', label: 'Planning', icone: <Calendar size={20} /> },
        { chemin: '/historique', label: 'Historique', icone: <History size={20} /> },
        ...(session.role === 'admin' || session.role === 'enseignant'
          ? [{ chemin: '/salles', label: 'Salles', icone: <Building2 size={20} /> }]
          : []),
        ...(session.role === 'admin'
          ? [{ chemin: '/admin', label: 'Administration', icone: <LayoutDashboard size={20} /> }]
          : []),
      ]
    : [
        { chemin: '/planning', label: 'Planning public', icone: <Calendar size={20} /> }
      ];

  return (
    <>
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between bg-gradient-to-r from-primary to-secondary text-white p-4 shadow-md z-40 relative">
        <Link href={session ? '/planning' : '/login'} className="flex items-center gap-2">
          <div className="bg-accent rounded-lg p-1.5 text-accent-foreground">
            <BookOpen size={20} />
          </div>
          <span className="font-extrabold tracking-tight">SGS ESGIS</span>
        </Link>
        <button onClick={() => setMenuOuvert(!menuOuvert)} className="text-white hover:text-accent transition-colors">
          {menuOuvert ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      {menuOuvert && (
        <div className="md:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" onClick={() => setMenuOuvert(false)} />
      )}

      {/* Sidebar Container */}
      <aside className={`fixed md:static inset-y-0 left-0 z-50 w-[260px] bg-gradient-to-b from-primary to-secondary text-white shadow-2xl md:shadow-none transition-transform duration-300 ease-in-out flex flex-col ${menuOuvert ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        
        {/* Logo Area */}
        <div className="p-6 md:p-8">
          <Link href={session ? '/planning' : '/login'} className="flex items-center gap-3 group">
            <div className="bg-accent rounded-xl p-2.5 text-accent-foreground group-hover:scale-105 transition-transform shadow-lg shadow-accent/20">
              <BookOpen size={24} />
            </div>
            <div>
              <div className="font-extrabold text-lg leading-tight tracking-tight">SGS ESGIS</div>
              <div className="text-accent text-[10px] font-bold uppercase tracking-widest mt-0.5">Université</div>
            </div>
          </Link>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
          {liensNav.map((lien) => {
            const actif = lienActif(lien.chemin);
            return (
              <Link
                key={lien.chemin}
                href={lien.chemin}
                onClick={() => setMenuOuvert(false)}
                className={`flex items-center justify-between px-4 py-3.5 rounded-2xl transition-all duration-200 group ${
                  actif 
                    ? 'bg-white text-primary font-bold shadow-lg shadow-black/10 translate-x-1' 
                    : 'text-white/80 hover:bg-white/10 hover:text-white font-medium'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`${actif ? 'text-secondary' : 'text-white/70 group-hover:text-white'}`}>
                    {lien.icone}
                  </div>
                  {lien.label}
                </div>
                {actif && <ChevronRight size={16} className="text-primary/50" />}
              </Link>
            );
          })}
        </nav>

        {/* User Area / Bottom Actions */}
        <div className="p-4 mt-auto">
          {session ? (
            <div className="bg-white/10 rounded-2xl p-4 backdrop-blur-sm border border-white/10">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-accent text-accent-foreground flex items-center justify-center font-bold text-sm shadow-inner shrink-0">
                  {session.prenom[0]}{session.nom[0]}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold truncate">{session.prenom} {session.nom}</div>
                  <div className="text-[10px] text-accent font-bold uppercase tracking-wider truncate">{session.role}</div>
                </div>
              </div>
              <button
                onClick={seDeconnecter}
                className="w-full flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white py-2.5 rounded-xl text-sm font-semibold transition-colors border border-white/5"
              >
                <LogOut size={16} />
                Déconnexion
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              onClick={() => setMenuOuvert(false)}
              className="flex items-center justify-center gap-2 bg-accent hover:bg-accent/90 text-accent-foreground font-bold py-3.5 px-4 rounded-xl transition-all shadow-lg shadow-accent/20 hover:scale-[1.02]"
            >
              <LogIn size={18} />
              Connexion
            </Link>
          )}
        </div>
      </aside>
    </>
  );
}
