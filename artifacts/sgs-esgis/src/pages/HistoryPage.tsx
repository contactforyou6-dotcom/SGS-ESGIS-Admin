/**
 * Page Historique SGS-ESGIS v2.0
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
    <div className="bg-card rounded-3xl border border-card-border p-5 opacity-80 hover:opacity-100 transition-all hover:shadow-lg flex flex-col h-full grayscale hover:grayscale-0">
      <div className="flex items-start justify-between gap-3 mb-3">
        <h3 className="font-extrabold text-foreground text-lg leading-tight truncate">{reservation.titre}</h3>
        {peutSupprimer && (
          <button
            onClick={() => confirm ? onSupprimer(reservation.id) : (setConfirm(true), setTimeout(() => setConfirm(false), 3000))}
            className={`shrink-0 p-2 rounded-xl transition-all text-xs font-bold shadow-sm border ${
              confirm ? 'bg-red-500 text-white border-red-500 shadow-red-500/20' : 'bg-white border-border text-muted-foreground hover:text-red-500 hover:border-red-200'
            }`}
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>

      <div className="space-y-2 text-sm font-semibold text-muted-foreground flex-1">
        <div className="flex items-center gap-3">
          <Calendar size={16} className="text-muted-foreground/60" />
          <span className="capitalize text-foreground">{dateStr}</span>
        </div>
        <div className="flex items-center gap-3">
          <Clock size={16} className="text-muted-foreground/60" />
          <span className="text-foreground">{reservation.heureDebut} – {reservation.heureFin}</span>
        </div>
        <div className="flex items-center gap-3">
          <MapPin size={16} className="text-muted-foreground/60" />
          <span className="text-foreground">{salle ? salle.nom : 'Salle inconnue'}</span>
        </div>
        <div className="flex items-center gap-3">
          <Users size={16} className="text-muted-foreground/60" />
          <span className="text-foreground truncate">{reservation.annee} · {reservation.specialite.split('/')[0].trim()}</span>
        </div>
        {enseignant && (
          <div className="pt-2 mt-2 border-t border-border/50 text-foreground">
            Par {enseignant.prenom} {enseignant.nom}
          </div>
        )}
      </div>

      <div className="flex gap-2 mt-4 pt-3 border-t border-border/50 flex-wrap">
        <span className="text-[10px] bg-muted text-muted-foreground px-2 py-1 rounded-md font-bold uppercase tracking-widest">{reservation.pole}</span>
        <span className="text-[10px] bg-muted text-muted-foreground px-2 py-1 rounded-md font-bold uppercase tracking-widest">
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
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-foreground tracking-tight">Historique</h1>
          <p className="text-muted-foreground font-medium mt-2 text-base">
            Archives des cours passés.
          </p>
        </div>
      </div>

      <div className="bg-card rounded-3xl border border-card-border p-3 flex flex-col md:flex-row items-center gap-3 shadow-sm">
        <div className="relative flex-1 w-full">
          <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            className="w-full bg-background border-none rounded-2xl pl-12 pr-4 py-4 text-sm font-semibold transition-all focus:outline-none focus:ring-4 focus:ring-primary/10 placeholder:font-medium"
            placeholder="Rechercher dans l'historique..."
            value={recherche}
            onChange={e => setRecherche(e.target.value)}
          />
        </div>
        <div className="px-5 py-3 bg-muted rounded-2xl border border-border text-sm font-bold text-muted-foreground whitespace-nowrap hidden md:block">
          {affichees.length} cours archivés
        </div>
      </div>

      {erreur && (
        <div className="flex items-center gap-3 bg-red-50 border border-red-100 text-red-700 rounded-2xl p-4 text-sm shadow-sm font-bold">
          <AlertCircle size={20} className="text-red-500" />
          {erreur}
        </div>
      )}

      {parMois.size === 0 ? (
        <div className="text-center py-32 bg-white rounded-3xl border border-border border-dashed">
          <History size={64} className="mx-auto mb-4 text-muted-foreground/30" />
          <p className="text-xl font-extrabold text-foreground mb-2">Aucun historique</p>
          <p className="text-muted-foreground font-medium max-w-sm mx-auto">
            Les cours passés apparaîtront ici automatiquement une fois leur date révolue.
          </p>
        </div>
      ) : (
        <div className="space-y-12">
          {Array.from(parMois.entries()).map(([mois, items]) => (
            <div key={mois} className="relative">
              <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-xl pb-4 mb-4 flex items-center gap-3">
                <h2 className="text-base font-extrabold text-foreground uppercase tracking-widest capitalize px-4 py-2 bg-white border border-border rounded-xl shadow-sm">
                  {mois}
                </h2>
                <span className="text-xs bg-muted text-muted-foreground px-3 py-1.5 rounded-lg font-bold">
                  {items.length} cours
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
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
  );
}
