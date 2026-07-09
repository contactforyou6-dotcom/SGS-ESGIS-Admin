/**
 * Tableau de bord Administrateur SGS-ESGIS v2.0
 * - Statistiques d'occupation par campus
 * - Gestion du statut des salles
 * - Purge de l'historique
 * - Liste des utilisateurs inscrits
 */

import { useState, useCallback } from 'react';
import {
  getSession, getStatistiquesParCampus, getUtilisateurs,
  mettreAJourStatutSalle, getSalles, purgerHistorique,
  StatsCampus, Utilisateur, Salle
} from '@/store/sgs-store';
import {
  LayoutDashboard, Users, Building2, Trash2,
  CheckCircle, XCircle, AlertTriangle, RefreshCw,
  BarChart3, MapPin, GraduationCap
} from 'lucide-react';

type Onglet = 'stats' | 'salles' | 'utilisateurs' | 'maintenance';

export function AdminPage() {
  const session = getSession();
  const [onglet, setOnglet] = useState<Onglet>('stats');
  const [stats, setStats] = useState<StatsCampus[]>(() => getStatistiquesParCampus());
  const [salles, setSalles] = useState<Salle[]>(() => getSalles());
  const [utilisateurs, setUtilisateurs] = useState<Utilisateur[]>(() =>
    session ? getUtilisateurs(session) : []
  );
  const [message, setMessage] = useState<{ type: 'succes' | 'erreur'; texte: string } | null>(null);
  const [confirmPurge, setConfirmPurge] = useState(false);

  const afficherMessage = (type: 'succes' | 'erreur', texte: string) => {
    setMessage({ type, texte });
    setTimeout(() => setMessage(null), 3500);
  };

  const actualiser = useCallback(() => {
    setStats(getStatistiquesParCampus());
    setSalles(getSalles());
    if (session) setUtilisateurs(getUtilisateurs(session));
  }, [session]);

  const toggleStatutSalle = (salleId: string, statutActuel: string) => {
    if (!session) return;
    const nouveauStatut = statutActuel === 'Disponible' ? 'Indisponible' : 'Disponible';
    const res = mettreAJourStatutSalle(salleId, nouveauStatut, session);
    if (res.succes) {
      afficherMessage('succes', `Salle mise à jour : ${nouveauStatut}`);
      actualiser();
    } else {
      afficherMessage('erreur', res.erreur || 'Erreur.');
    }
  };

  const handlePurge = () => {
    if (!session) return;
    if (!confirmPurge) {
      setConfirmPurge(true);
      setTimeout(() => setConfirmPurge(false), 4000);
      return;
    }
    const res = purgerHistorique(session);
    if (res.succes) {
      afficherMessage('succes', 'Historique purgé avec succès.');
      setConfirmPurge(false);
      actualiser();
    } else {
      afficherMessage('erreur', res.erreur || 'Erreur.');
    }
  };

  const onglets: { id: Onglet; label: string; icone: React.ReactNode }[] = [
    { id: 'stats', label: 'Statistiques', icone: <BarChart3 size={16} /> },
    { id: 'salles', label: 'Salles', icone: <Building2 size={16} /> },
    { id: 'utilisateurs', label: 'Utilisateurs', icone: <Users size={16} /> },
    { id: 'maintenance', label: 'Maintenance', icone: <AlertTriangle size={16} /> },
  ];

  const roleLabel = (role: string) => ({
    admin: { label: 'Admin', cls: 'bg-red-100 text-red-700' },
    enseignant: { label: 'Enseignant', cls: 'bg-blue-100 text-blue-700' },
    etudiant: { label: 'Étudiant', cls: 'bg-green-100 text-green-700' },
  }[role] || { label: role, cls: 'bg-gray-100 text-gray-600' });

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* En-tête */}
      <div className="bg-[#0D3B66] text-white">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <LayoutDashboard size={22} className="text-yellow-400" />
            Tableau de bord Administrateur
          </h1>
          <p className="text-blue-200 text-sm mt-0.5">
            Gestion centralisée — ESGIS SGS v2.0
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Message de retour */}
        {message && (
          <div className={`flex items-center gap-2 rounded-lg p-3 text-sm mb-4 ${
            message.type === 'succes'
              ? 'bg-green-50 border border-green-200 text-green-700'
              : 'bg-red-50 border border-red-200 text-red-700'
          }`}>
            {message.type === 'succes' ? <CheckCircle size={16} /> : <XCircle size={16} />}
            {message.texte}
          </div>
        )}

        {/* Onglets */}
        <div className="flex gap-1 bg-white rounded-xl border border-gray-100 p-1 mb-6 overflow-x-auto">
          {onglets.map(o => (
            <button
              key={o.id}
              onClick={() => setOnglet(o.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                onglet === o.id
                  ? 'bg-[#0D3B66] text-white shadow-sm'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              {o.icone}
              {o.label}
            </button>
          ))}
        </div>

        {/* ── STATISTIQUES ── */}
        {onglet === 'stats' && (
          <div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {/* KPIs globaux */}
              <div className="bg-white rounded-xl border border-gray-100 p-5 col-span-1 md:col-span-3 grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Total salles</p>
                  <p className="text-2xl font-bold text-[#0D3B66] mt-1">{salles.length}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Disponibles</p>
                  <p className="text-2xl font-bold text-green-600 mt-1">
                    {salles.filter(s => s.statut === 'Disponible').length}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Indisponibles</p>
                  <p className="text-2xl font-bold text-red-500 mt-1">
                    {salles.filter(s => s.statut === 'Indisponible').length}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Utilisateurs</p>
                  <p className="text-2xl font-bold text-blue-600 mt-1">{utilisateurs.length}</p>
                </div>
              </div>
            </div>

            {/* Stats par campus */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {stats.map(s => (
                <div key={s.campus} className="bg-white rounded-xl border border-gray-100 p-5">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="bg-blue-50 rounded-lg p-2">
                      <MapPin size={18} className="text-[#0D3B66]" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800">{s.campus}</h3>
                      <p className="text-xs text-gray-500">Campus</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Total salles</span>
                      <span className="font-semibold">{s.totalSalles}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-green-600">Disponibles</span>
                      <span className="font-semibold text-green-600">{s.sallesDisponibles}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-red-500">Indisponibles</span>
                      <span className="font-semibold text-red-500">{s.sallesIndisponibles}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Cours à venir</span>
                      <span className="font-semibold text-[#0D3B66]">{s.reservationsActives}</span>
                    </div>

                    {/* Barre de progression */}
                    <div>
                      <div className="flex justify-between text-xs text-gray-500 mb-1">
                        <span>Taux d'indisponibilité</span>
                        <span>{s.tauxOccupation}%</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            s.tauxOccupation > 50 ? 'bg-red-400' : s.tauxOccupation > 20 ? 'bg-yellow-400' : 'bg-green-400'
                          }`}
                          style={{ width: `${s.tauxOccupation}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── SALLES ── */}
        {onglet === 'salles' && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-base font-semibold text-gray-700">
                Catalogue des salles ({salles.length})
              </h2>
              <button onClick={actualiser} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700">
                <RefreshCw size={14} />
                Actualiser
              </button>
            </div>

            <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Salle</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Campus</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Bâtiment</th>
                    <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Cap.</th>
                    <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Statut</th>
                    <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {salles.map(s => (
                    <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-800">{s.nom}</td>
                      <td className="px-4 py-3 text-gray-600">{s.campus}</td>
                      <td className="px-4 py-3 text-gray-600">{s.batiment}</td>
                      <td className="px-4 py-3 text-center text-gray-600">{s.capacite}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                          s.statut === 'Disponible'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {s.statut === 'Disponible'
                            ? <CheckCircle size={11} />
                            : <XCircle size={11} />
                          }
                          {s.statut}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => toggleStatutSalle(s.id, s.statut)}
                          className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                            s.statut === 'Disponible'
                              ? 'bg-red-50 text-red-600 hover:bg-red-100'
                              : 'bg-green-50 text-green-600 hover:bg-green-100'
                          }`}
                        >
                          {s.statut === 'Disponible' ? 'Désactiver' : 'Réactiver'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── UTILISATEURS ── */}
        {onglet === 'utilisateurs' && (
          <div>
            <h2 className="text-base font-semibold text-gray-700 mb-4">
              Utilisateurs inscrits ({utilisateurs.length})
            </h2>
            <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Nom complet</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Matricule</th>
                    <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Rôle</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">Profil</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden lg:table-cell">Inscription</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {utilisateurs.map(u => {
                    const { label, cls } = roleLabel(u.role);
                    return (
                      <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-[#0D3B66] text-white text-xs flex items-center justify-center font-semibold shrink-0">
                              {u.prenom[0]}{u.nom[0]}
                            </div>
                            <span className="font-medium text-gray-800">{u.prenom} {u.nom}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono text-gray-600 text-xs">{u.matricule}</td>
                        <td className="px-4 py-3 text-center">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${cls}`}>
                            {label}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-500 text-xs hidden md:table-cell">
                          {u.role === 'etudiant' && u.pole ? (
                            <div className="flex items-center gap-1">
                              <GraduationCap size={12} className="text-gray-400" />
                              <span>{u.annee} · {u.pole}</span>
                            </div>
                          ) : u.role === 'enseignant' ? (
                            <span className="text-gray-400">Toutes filières</span>
                          ) : (
                            <span className="text-red-400 font-medium">Super admin</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-gray-400 text-xs hidden lg:table-cell">
                          {new Date(u.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── MAINTENANCE ── */}
        {onglet === 'maintenance' && (
          <div className="max-w-lg">
            <h2 className="text-base font-semibold text-gray-700 mb-4">
              Opérations de maintenance
            </h2>

            <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
              <div className="flex items-start gap-3">
                <div className="bg-red-50 rounded-lg p-2.5 shrink-0">
                  <Trash2 size={20} className="text-red-500" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-800">Purger l'historique</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Supprime définitivement toutes les réservations passées du localStorage.
                    Les cours actifs et futurs ne sont pas affectés.
                  </p>
                  <div className="mt-3">
                    <button
                      onClick={handlePurge}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        confirmPurge
                          ? 'bg-red-600 text-white animate-pulse'
                          : 'bg-red-50 text-red-600 hover:bg-red-100'
                      }`}
                    >
                      <Trash2 size={15} />
                      {confirmPurge ? 'Cliquer encore pour confirmer la purge' : 'Lancer la purge'}
                    </button>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-4 flex items-start gap-3">
                <div className="bg-yellow-50 rounded-lg p-2.5 shrink-0">
                  <AlertTriangle size={20} className="text-yellow-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">Information système</h3>
                  <div className="text-sm text-gray-500 mt-1 space-y-1">
                    <p>Stockage : <span className="font-mono text-gray-700">localStorage</span></p>
                    <p>Clés utilisées : <span className="font-mono text-gray-700">sgs:utilisateurs, sgs:salles, sgs:reservations</span></p>
                    <p>Version : <span className="font-medium text-[#0D3B66]">SGS ESGIS v2.0</span></p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
