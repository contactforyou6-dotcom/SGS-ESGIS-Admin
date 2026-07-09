/**
 * Page de planning SGS-ESGIS v2.0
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
  AlertCircle, ChevronRight, Search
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
    <div className="bg-card rounded-3xl border border-card-border shadow-sm hover:shadow-xl hover:shadow-black/5 transition-all p-5 group flex flex-col h-full relative overflow-hidden">
      {/* Accent Top Border */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary to-secondary opacity-80" />

      {/* En-tête de la carte */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-extrabold text-foreground text-lg leading-tight truncate">{reservation.titre}</h3>
          {reservation.description && (
            <p className="text-sm font-medium text-muted-foreground mt-1 line-clamp-2 leading-relaxed">{reservation.description}</p>
          )}
        </div>
        {peutSupprimer && (
          <button
            onClick={handleSupprimer}
            className={`shrink-0 p-2 rounded-xl transition-colors text-xs font-bold ${
              confirmation
                ? 'bg-red-500 text-white animate-pulse shadow-md shadow-red-500/20'
                : 'text-muted-foreground hover:text-red-500 hover:bg-red-50'
            }`}
            title={confirmation ? 'Cliquer encore pour confirmer' : 'Annuler ce cours'}
          >
            {confirmation ? (
              <span className="flex items-center gap-1.5">
                <Trash2 size={14} /> Confirmer
              </span>
            ) : (
              <Trash2 size={18} />
            )}
          </button>
        )}
      </div>

      {/* Métadonnées */}
      <div className="space-y-2.5 text-sm font-medium text-foreground mb-5 flex-1">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Calendar size={16} />
          </div>
          <span className="capitalize">{dateFormatee}</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
            <Clock size={16} />
          </div>
          <span>{reservation.heureDebut} – {reservation.heureFin}</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-accent/20 text-[#B45309] flex items-center justify-center shrink-0">
            <MapPin size={16} />
          </div>
          <span>{salle ? <><span className="font-bold">{salle.nom}</span> — {salle.batiment}</> : 'Salle inconnue'}</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-muted text-muted-foreground flex items-center justify-center shrink-0">
            <Users size={16} />
          </div>
          <span className="truncate">{reservation.annee} · {reservation.specialite}</span>
        </div>
      </div>

      {/* Badge filière */}
      <div className="mt-auto pt-4 border-t border-border flex flex-wrap gap-2">
        <span className="text-xs bg-primary/10 text-primary px-2.5 py-1 rounded-lg font-bold tracking-wide">
          {reservation.pole}
        </span>
        <span className="text-xs bg-accent/20 text-[#B45309] px-2.5 py-1 rounded-lg font-bold tracking-wide">
          {reservation.filiere.split(',')[0]}
        </span>
        {enseignant && (
          <span className="text-xs bg-muted text-foreground px-2.5 py-1 rounded-lg font-bold ml-auto">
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
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8 pb-20">
      {/* Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-foreground tracking-tight">Planning des cours</h1>
          <p className="text-muted-foreground font-medium mt-2 text-base">
            {session
              ? `Bienvenue, ${session.prenom} ${session.nom} — Consultez votre emploi du temps.`
              : 'Consultation publique — Utilisez les filtres pour naviguer.'}
          </p>
        </div>
        {peutCreer && (
          <button
            onClick={() => setFormulaireOuvert(true)}
            className="flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white font-bold px-6 py-3.5 rounded-2xl text-sm transition-all shadow-xl shadow-primary/20 shrink-0 hover:scale-[1.02] active:scale-[0.98]"
          >
            <CalendarPlus size={20} />
            Nouveau cours
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Panneau de filtrage */}
        <div className="lg:col-span-1 space-y-6">
          <FilterCascade
            filtre={filtre}
            onFiltreChange={setFiltre}
            verrouille={session?.role === 'etudiant'}
          />

          <div className="bg-card rounded-3xl shadow-sm border border-card-border p-5">
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3 block">
              Rechercher
            </label>
            <div className="relative">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                className="w-full bg-background border-2 border-border rounded-xl pl-11 pr-4 py-3 text-sm font-semibold transition-all focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary placeholder:font-medium"
                placeholder="Titre, filière..."
                value={recherche}
                onChange={e => setRecherche(e.target.value)}
              />
            </div>
          </div>

          <div className="bg-card rounded-3xl shadow-sm border border-card-border p-5">
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">Aperçu</p>
            <div className="space-y-3 text-sm font-semibold">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Cours affichés</span>
                <span className="bg-primary/10 text-primary px-3 py-1 rounded-lg text-base">{reservationsFiltrees.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Total du campus</span>
                <span className="bg-muted text-foreground px-3 py-1 rounded-lg text-base">{reservations.length}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Grille du planning */}
        <div className="lg:col-span-3">
          {erreurSuppression && (
            <div className="flex items-center gap-3 bg-red-50 border border-red-100 text-red-700 rounded-2xl p-4 text-sm mb-6 shadow-sm">
              <AlertCircle size={20} className="text-red-500" />
              <span className="font-bold">{erreurSuppression}</span>
            </div>
          )}

          {groupesParDate.size === 0 ? (
            <div className="text-center py-32 bg-white rounded-3xl border border-border border-dashed">
              <Calendar size={64} className="mx-auto mb-4 text-muted-foreground/30" />
              <p className="text-xl font-extrabold text-foreground mb-2">Aucun cours prévu</p>
              <p className="text-muted-foreground font-medium max-w-sm mx-auto">
                {Object.values(filtre).some(Boolean)
                  ? 'Il n\'y a pas de cours correspondant à vos filtres actuels. Essayez de les modifier.'
                  : 'Le planning est entièrement vide pour le moment.'}
              </p>
              {peutCreer && (
                <button
                  onClick={() => setFormulaireOuvert(true)}
                  className="mt-8 bg-primary text-white px-6 py-3 rounded-xl text-sm font-bold shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all hover:scale-[1.02]"
                >
                  Planifier le premier cours
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-12">
              {Array.from(groupesParDate.entries()).map(([date, items]) => {
                const d = new Date(date + 'T00:00:00');
                const estAujourdhui = date === new Date().toISOString().split('T')[0];
                const dateLabel = d.toLocaleDateString('fr-FR', {
                  weekday: 'long', day: 'numeric', month: 'long'
                });

                return (
                  <div key={date} className="relative">
                    {/* Date Header */}
                    <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-xl pb-4 mb-4 flex items-center gap-4">
                      <div className={`px-4 py-2 rounded-xl text-sm font-bold shadow-sm ${
                        estAujourdhui
                          ? 'bg-gradient-to-r from-accent to-[#FDE68A] text-[#78350F]'
                          : 'bg-white border border-border text-foreground'
                      }`}>
                        {estAujourdhui ? "Aujourd'hui" : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground text-sm font-semibold">
                        <ChevronRight size={16} />
                        <span className="capitalize">{dateLabel}</span>
                        <span className="ml-2 text-xs bg-muted px-2.5 py-1 rounded-lg">
                          {items.length} cours
                        </span>
                      </div>
                    </div>

                    {/* Cartes */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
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

      {formulaireOuvert && (
        <ReservationForm
          onFermer={() => setFormulaireOuvert(false)}
          onSuccess={actualiser}
        />
      )}
    </div>
  );
}
