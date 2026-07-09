/**
 * Page Historique SGS-ESGIS v2.0
 * Affiche les réservations passées (date < aujourd'hui).
 * Accessible uniquement aux utilisateurs connectés.
 */

import { useState } from 'react';
import { getHistoriqueReservations, getSalleById, getEnseignantById, supprimerReservation, getSession, Reservation } from '@/store/sgs-store';
import { History, Calendar, Clock, MapPin, Users, Search, Trash2, AlertCircle } from 'lucide-react';

function CarteHistorique({ reservation, peutSupprimer, onSupprimer }: {
  reservation: Reservation;
  peutSupprimer: boolean;
  onSupprimer: (id: string) => void;
}) {
  const [confirm, setConfirm] = useState(false);
  const salle = getSalleById(reservation.salleId);
  const enseignant = getEnseignantById(reservation.enseignantId);

  const d = new Date(reservation.date + 'T00:00:00');
  const dateStr = d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-4 opacity-80 hover:opacity-100 transition-opacity">
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="font-medium text-gray-700 text-sm truncate">{reservation.titre}</h3>
        {peutSupprimer && (
          <button
            onClick={() => confirm ? onSupprimer(reservation.id) : (setConfirm(true), setTimeout(() => setConfirm(false), 3000))}
            className={`shrink-0 text-xs px-2 py-1 rounded-lg transition-colors ${
              confirm ? 'bg-red-500 text-white' : 'text-gray-400 hover:text-red-500'
            }`}
          >
            <Trash2 size={12} />
          </button>
        )}
      </div>

      <div className="space-y-1 text-xs text-gray-500">
        <div className="flex items-center gap-1.5">
          <Calendar size={11} className="text-gray-400" />
          <span className="capitalize">{dateStr}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock size={11} className="text-gray-400" />
          <span>{reservation.heureDebut} – {reservation.heureFin}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <MapPin size={11} className="text-gray-400" />
          <span>{salle ? salle.nom : 'Salle inconnue'}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Users size={11} className="text-gray-400" />
          <span>{reservation.annee} · {reservation.specialite.split('/')[0].trim()}</span>
        </div>
        {enseignant && (
          <div className="text-gray-400 pt-1">
            Par {enseignant.prenom} {enseignant.nom}
          </div>
        )}
      </div>

      <div className="flex gap-1 mt-2 flex-wrap">
        <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{reservation.pole}</span>
        <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
          {reservation.filiere.split(',')[0]}
        </span>
      </div>
    </div>
  );
}

export function HistoryPage() {
  const session = getSession();
  const [historique, setHistorique] = useState<Reservation[]>(() => getHistoriqueReservations());
  const [recherche, setRecherche] = useState('');
  const [erreur, setErreur] = useState('');

  const handleSupprimer = (id: string) => {
    if (!session) return;
    const res = supprimerReservation(id, session);
    if (res.succes) {
      setHistorique(getHistoriqueReservations());
    } else {
      setErreur(res.erreur || 'Erreur.');
      setTimeout(() => setErreur(''), 3000);
    }
  };

  const filtre = recherche.trim().toLowerCase();
  const affichees = filtre
    ? historique.filter(r =>
        r.titre.toLowerCase().includes(filtre) ||
        r.specialite.toLowerCase().includes(filtre) ||
        r.filiere.toLowerCase().includes(filtre) ||
        r.pole.toLowerCase().includes(filtre)
      )
    : historique;

  // Grouper par mois
  const parMois = new Map<string, Reservation[]>();
  [...affichees]
    .sort((a, b) => b.date.localeCompare(a.date))
    .forEach(r => {
      const d = new Date(r.date + 'T00:00:00');
      const cle = d.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
      const liste = parMois.get(cle) || [];
      liste.push(r);
      parMois.set(cle, liste);
    });

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* En-tête */}
      <div className="bg-[#0D3B66] text-white">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <History size={22} className="text-yellow-400" />
            Historique des cours
          </h1>
          <p className="text-blue-200 text-sm mt-0.5">
            Tous les cours passés — archivés automatiquement
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Barre de recherche */}
        <div className="bg-white rounded-xl border border-gray-100 p-4 mb-6 flex items-center gap-3">
          <Search size={18} className="text-gray-400 shrink-0" />
          <input
            type="text"
            className="flex-1 text-sm focus:outline-none"
            placeholder="Rechercher dans l'historique (titre, filière, spécialité, campus...)"
            value={recherche}
            onChange={e => setRecherche(e.target.value)}
          />
          <span className="text-xs text-gray-400 shrink-0">
            {affichees.length} cours trouvé{affichees.length !== 1 ? 's' : ''}
          </span>
        </div>

        {erreur && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm mb-4">
            <AlertCircle size={16} />
            {erreur}
          </div>
        )}

        {parMois.size === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <History size={48} className="mx-auto mb-3 opacity-30" />
            <p className="font-medium text-gray-500">Aucun historique disponible</p>
            <p className="text-sm mt-1">Les cours passés apparaîtront ici automatiquement.</p>
          </div>
        ) : (
          <div className="space-y-8">
            {Array.from(parMois.entries()).map(([mois, items]) => (
              <div key={mois}>
                <div className="flex items-center gap-2 mb-3">
                  <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide capitalize">{mois}</h2>
                  <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                    {items.length} cours
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                  {items.map(r => (
                    <CarteHistorique
                      key={r.id}
                      reservation={r}
                      peutSupprimer={
                        session?.role === 'admin' ||
                        (session?.role === 'enseignant' && r.enseignantId === session.utilisateurId)
                      }
                      onSupprimer={handleSupprimer}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
