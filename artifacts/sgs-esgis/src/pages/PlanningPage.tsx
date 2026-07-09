/**
 * Page de planning SGS-ESGIS v2.0
 * - Étudiants connectés : filtre automatique sur leur profil
 * - Enseignants / Visiteurs : navigation manuelle en cascade
 * - Enseignants / Admin : bouton pour créer une réservation
 */

import { useState, useCallback } from 'react';
import {
  getSession, getActiveReservations, supprimerReservation,
  getReservationsFiltrees, getSalleById, getEnseignantById,
  Reservation, Pole, Filiere, Annee
} from '@/store/sgs-store';
import { FilterCascade, FiltreActif } from '@/components/FilterCascade';
import { ReservationForm } from '@/components/ReservationForm';
import {
  CalendarPlus, Trash2, Calendar, Clock, MapPin, Users,
  BookOpen, AlertCircle, ChevronRight, Search
} from 'lucide-react';

function CarteReservation({
  reservation,
  onSupprimer,
  peutSupprimer
}: {
  reservation: Reservation;
  onSupprimer: (id: string) => void;
  peutSupprimer: boolean;
}) {
  const [confirmation, setConfirmation] = useState(false);
  const salle = getSalleById(reservation.salleId);
  const enseignant = getEnseignantById(reservation.enseignantId);

  const date = new Date(reservation.date + 'T00:00:00');
  const dateFormatee = date.toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });

  const handleSupprimer = () => {
    if (!confirmation) {
      setConfirmation(true);
      setTimeout(() => setConfirmation(false), 3000);
    } else {
      onSupprimer(reservation.id);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow p-4 group">
      {/* En-tête de la carte */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-800 truncate">{reservation.titre}</h3>
          {reservation.description && (
            <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{reservation.description}</p>
          )}
        </div>
        {peutSupprimer && (
          <button
            onClick={handleSupprimer}
            className={`shrink-0 p-1.5 rounded-lg transition-colors text-xs font-medium ${
              confirmation
                ? 'bg-red-600 text-white animate-pulse'
                : 'text-gray-400 hover:text-red-500 hover:bg-red-50'
            }`}
            title={confirmation ? 'Cliquer encore pour confirmer' : 'Annuler ce cours'}
          >
            {confirmation ? (
              <span className="flex items-center gap-1">
                <Trash2 size={13} /> Confirmer
              </span>
            ) : (
              <Trash2 size={15} />
            )}
          </button>
        )}
      </div>

      {/* Métadonnées */}
      <div className="space-y-1.5 text-xs text-gray-600">
        <div className="flex items-center gap-1.5">
          <Calendar size={13} className="text-[#0D3B66] shrink-0" />
          <span className="capitalize">{dateFormatee}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock size={13} className="text-[#0D3B66] shrink-0" />
          <span>{reservation.heureDebut} – {reservation.heureFin}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <MapPin size={13} className="text-[#0D3B66] shrink-0" />
          <span>{salle ? `${salle.nom} — ${salle.batiment}` : 'Salle inconnue'}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Users size={13} className="text-[#0D3B66] shrink-0" />
          <span>{reservation.annee} · {reservation.specialite}</span>
        </div>
      </div>

      {/* Badge filière */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-medium">
          {reservation.pole}
        </span>
        <span className="text-xs bg-yellow-50 text-yellow-700 px-2 py-0.5 rounded-full font-medium">
          {reservation.filiere.split(',')[0]}
        </span>
        {enseignant && (
          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
            {enseignant.prenom} {enseignant.nom}
          </span>
        )}
      </div>
    </div>
  );
}

function grouperParDate(reservations: Reservation[]): Map<string, Reservation[]> {
  const map = new Map<string, Reservation[]>();
  const triees = [...reservations].sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return a.heureDebut.localeCompare(b.heureDebut);
  });
  for (const r of triees) {
    const liste = map.get(r.date) || [];
    liste.push(r);
    map.set(r.date, liste);
  }
  return map;
}

export function PlanningPage() {
  const session = getSession();
  const [reservations, setReservations] = useState<Reservation[]>(() => getActiveReservations());
  const [formulaireOuvert, setFormulaireOuvert] = useState(false);
  const [erreurSuppression, setErreurSuppression] = useState('');
  const [recherche, setRecherche] = useState('');

  // Filtre : pré-rempli pour les étudiants
  const filtreInitial: FiltreActif = session?.role === 'etudiant'
    ? {
        pole: session.pole,
        filiere: session.filiere,
        specialite: session.specialite,
        annee: session.annee,
      }
    : {};

  const [filtre, setFiltre] = useState<FiltreActif>(filtreInitial);

  const actualiser = useCallback(() => {
    setReservations(getActiveReservations());
  }, []);

  const handleSupprimer = (id: string) => {
    if (!session) return;
    const resultat = supprimerReservation(id, session);
    if (resultat.succes) {
      actualiser();
      setErreurSuppression('');
    } else {
      setErreurSuppression(resultat.erreur || 'Erreur lors de la suppression.');
      setTimeout(() => setErreurSuppression(''), 4000);
    }
  };

  // Filtrage + recherche
  let reservationsFiltrees = getReservationsFiltrees(reservations, {
    pole: filtre.pole as Pole | undefined,
    filiere: filtre.filiere as Filiere | undefined,
    specialite: filtre.specialite,
    annee: filtre.annee as Annee | undefined,
  });

  if (recherche.trim()) {
    const q = recherche.toLowerCase();
    reservationsFiltrees = reservationsFiltrees.filter(r =>
      r.titre.toLowerCase().includes(q) ||
      r.specialite.toLowerCase().includes(q) ||
      r.filiere.toLowerCase().includes(q)
    );
  }

  const groupesParDate = grouperParDate(reservationsFiltrees);

  const peutCreer = session?.role === 'admin' || session?.role === 'enseignant';

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* En-tête de page */}
      <div className="bg-[#0D3B66] text-white">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-xl font-bold flex items-center gap-2">
                <BookOpen size={22} className="text-yellow-400" />
                Planning des cours
              </h1>
              <p className="text-blue-200 text-sm mt-0.5">
                {session
                  ? `Connecté en tant que ${session.prenom} ${session.nom} (${session.role})`
                  : 'Consultation sans connexion — utilisez les filtres pour naviguer'}
              </p>
            </div>
            {peutCreer && (
              <button
                onClick={() => setFormulaireOuvert(true)}
                className="flex items-center gap-2 bg-yellow-400 hover:bg-yellow-300 text-blue-900 font-semibold px-4 py-2.5 rounded-xl text-sm transition-colors shadow-sm"
              >
                <CalendarPlus size={17} />
                Nouveau cours
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Panneau de filtrage */}
          <div className="lg:col-span-1 space-y-4">
            <FilterCascade
              filtre={filtre}
              onFiltreChange={setFiltre}
              verrouille={session?.role === 'etudiant'}
            />

            {/* Barre de recherche */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 block">
                Rechercher un cours
              </label>
              <div className="relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  className="w-full border border-gray-200 rounded-lg pl-8 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Titre, filière..."
                  value={recherche}
                  onChange={e => setRecherche(e.target.value)}
                />
              </div>
            </div>

            {/* Résumé statistique */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Résumé</p>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Cours affichés</span>
                  <span className="font-semibold text-[#0D3B66]">{reservationsFiltrees.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total actif</span>
                  <span className="font-semibold text-gray-700">{reservations.length}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Grille du planning */}
          <div className="lg:col-span-3">
            {erreurSuppression && (
              <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm mb-4">
                <AlertCircle size={16} />
                {erreurSuppression}
              </div>
            )}

            {groupesParDate.size === 0 ? (
              <div className="text-center py-20 text-gray-400">
                <Calendar size={48} className="mx-auto mb-3 opacity-30" />
                <p className="font-medium text-gray-500">Aucun cours à afficher</p>
                <p className="text-sm mt-1">
                  {Object.values(filtre).some(Boolean)
                    ? 'Essayez de modifier vos filtres'
                    : 'Le planning est vide pour le moment'}
                </p>
                {peutCreer && (
                  <button
                    onClick={() => setFormulaireOuvert(true)}
                    className="mt-4 bg-[#0D3B66] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-800 transition-colors"
                  >
                    Créer le premier cours
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-6">
                {Array.from(groupesParDate.entries()).map(([date, items]) => {
                  const d = new Date(date + 'T00:00:00');
                  const estAujourdhui = date === new Date().toISOString().split('T')[0];
                  const dateLabel = d.toLocaleDateString('fr-FR', {
                    weekday: 'long', day: 'numeric', month: 'long'
                  });

                  return (
                    <div key={date}>
                      {/* En-tête de la journée */}
                      <div className="flex items-center gap-3 mb-3">
                        <div className={`px-3 py-1.5 rounded-lg text-sm font-semibold ${
                          estAujourdhui
                            ? 'bg-yellow-400 text-blue-900'
                            : 'bg-[#0D3B66] text-white'
                        }`}>
                          {estAujourdhui ? "Aujourd'hui" : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                        </div>
                        <div className="flex items-center gap-1 text-gray-500 text-sm">
                          <ChevronRight size={14} />
                          <span className="capitalize">{dateLabel}</span>
                          <span className="ml-1 text-xs bg-gray-100 px-2 py-0.5 rounded-full">
                            {items.length} cours
                          </span>
                        </div>
                      </div>

                      {/* Cartes des réservations */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                        {items.map(r => (
                          <CarteReservation
                            key={r.id}
                            reservation={r}
                            onSupprimer={handleSupprimer}
                            peutSupprimer={
                              session?.role === 'admin' ||
                              (session?.role === 'enseignant' && r.enseignantId === session.utilisateurId)
                            }
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Formulaire de réservation */}
      {formulaireOuvert && (
        <ReservationForm
          onFermer={() => setFormulaireOuvert(false)}
          onSuccess={actualiser}
        />
      )}
    </div>
  );
}
