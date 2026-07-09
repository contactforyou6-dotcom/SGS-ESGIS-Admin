/**
 * Formulaire de création d'une réservation de salle.
 */

import { useState } from 'react';
import {
  POLES, FILIERES, SPECIALITES_PAR_FILIERE, ANNEES,
  Pole, Filiere, Annee, getSallesParCampus,
  creerReservation, getSession, DonneesReservation
} from '@/store/sgs-store';
import { X, CalendarPlus, AlertCircle, CheckCircle } from 'lucide-react';

interface ReservationFormProps {
  onFermer: () => void;
  onSuccess: () => void;
}

export function ReservationForm({ onFermer, onSuccess }: ReservationFormProps) {
  const session = getSession();

  const [form, setForm] = useState({
    salleId: '',
    titre: '',
    description: '',
    date: '',
    heureDebut: '',
    heureFin: '',
    pole: '' as Pole | '',
    filiere: '' as Filiere | '',
    specialite: '',
    annee: '' as Annee | '',
  });

  const [erreur, setErreur] = useState('');
  const [succes, setSucces] = useState(false);
  const [chargement, setChargement] = useState(false);

  const sallesDisponibles = form.pole ? getSallesParCampus(form.pole as Pole).filter(s => s.statut === 'Disponible') : [];
  const specialitesDispo = form.filiere ? SPECIALITES_PAR_FILIERE[form.filiere as Filiere] : [];

  const dateMin = new Date().toISOString().split('T')[0];

  const maj = (champ: string, valeur: string) => {
    setErreur('');
    setForm(prev => {
      const nouveau = { ...prev, [champ]: valeur };
      if (champ === 'pole') {
        nouveau.salleId = '';
        nouveau.filiere = '';
        nouveau.specialite = '';
        nouveau.annee = '';
      }
      if (champ === 'filiere') {
        nouveau.specialite = '';
        nouveau.annee = '';
      }
      if (champ === 'specialite') {
        nouveau.annee = '';
      }
      return nouveau;
    });
  };

  const soumettre = (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;

    setChargement(true);
    setErreur('');

    const donnees: DonneesReservation = {
      salleId: form.salleId,
      titre: form.titre,
      description: form.description || undefined,
      date: form.date,
      heureDebut: form.heureDebut,
      heureFin: form.heureFin,
      pole: form.pole as Pole,
      filiere: form.filiere as Filiere,
      specialite: form.specialite,
      annee: form.annee as Annee,
    };

    const resultat = creerReservation(donnees, session);
    setChargement(false);

    if (resultat.succes) {
      setSucces(true);
      setTimeout(() => {
        onSuccess();
        onFermer();
      }, 1500);
    } else {
      setErreur(resultat.erreur || 'Erreur lors de la création.');
    }
  };

  const inputClass = "w-full bg-background border-2 border-border rounded-xl px-4 py-3.5 text-sm font-semibold transition-all focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary placeholder:font-medium";
  const labelClass = "block text-xs font-bold text-foreground uppercase tracking-widest mb-2";

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-card rounded-3xl shadow-2xl w-full max-w-2xl border border-border my-8 animate-in zoom-in-95 duration-200">
        <div className="bg-gradient-to-r from-primary to-secondary text-white px-8 py-6 rounded-t-3xl flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-sm"><CalendarPlus size={24} /></div>
            <h2 className="text-xl font-extrabold tracking-tight">Nouvelle réservation</h2>
          </div>
          <button onClick={onFermer} className="text-white/70 hover:text-white bg-white/10 hover:bg-white/20 p-2.5 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        {succes ? (
          <div className="p-12 text-center animate-in fade-in zoom-in duration-500">
            <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle size={48} className="text-green-500" />
            </div>
            <p className="text-green-700 font-extrabold text-2xl">Réservation confirmée !</p>
            <p className="text-muted-foreground font-medium mt-2">Le planning a été mis à jour.</p>
          </div>
        ) : (
          <form onSubmit={soumettre} className="p-8 space-y-6">
            {erreur && (
              <div className="flex items-start gap-3 bg-red-50 border border-red-100 text-red-700 rounded-2xl p-4 text-sm font-semibold shadow-sm">
                <AlertCircle size={20} className="shrink-0 text-red-500 mt-0.5" />
                <span>{erreur}</span>
              </div>
            )}

            <div className="space-y-6">
              <div>
                <label className={labelClass}>Titre du cours *</label>
                <input
                  type="text"
                  className={inputClass}
                  placeholder="Ex : Algorithmique — CM"
                  value={form.titre}
                  onChange={e => maj('titre', e.target.value)}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Description (optionnel)</label>
                <textarea
                  className={inputClass}
                  rows={2}
                  placeholder="Matériel requis, consignes..."
                  value={form.description}
                  onChange={e => maj('description', e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>Date *</label>
                  <input
                    type="date"
                    className={inputClass}
                    min={dateMin}
                    value={form.date}
                    onChange={e => maj('date', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className={labelClass}>Début *</label>
                  <input
                    type="time"
                    className={inputClass}
                    value={form.heureDebut}
                    onChange={e => maj('heureDebut', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className={labelClass}>Fin *</label>
                  <input
                    type="time"
                    className={inputClass}
                    value={form.heureFin}
                    onChange={e => maj('heureFin', e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            <hr className="border-border border-dashed" />

            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Pôle (Campus) *</label>
                  <select
                    className={inputClass}
                    value={form.pole}
                    onChange={e => maj('pole', e.target.value)}
                    required
                  >
                    <option value="">— Choisir un campus —</option>
                    {POLES.map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Salle *</label>
                  <select
                    className={inputClass}
                    value={form.salleId}
                    onChange={e => maj('salleId', e.target.value)}
                    required
                    disabled={!form.pole}
                  >
                    <option value="">— Choisir une salle —</option>
                    {sallesDisponibles.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.nom} (cap. {s.capacite})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>Filière *</label>
                  <select
                    className={inputClass}
                    value={form.filiere}
                    onChange={e => maj('filiere', e.target.value)}
                    required
                    disabled={!form.pole}
                  >
                    <option value="">— Filière —</option>
                    {FILIERES.map(f => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Spécialité *</label>
                  <select
                    className={inputClass}
                    value={form.specialite}
                    onChange={e => maj('specialite', e.target.value)}
                    required
                    disabled={!form.filiere}
                  >
                    <option value="">— Spécialité —</option>
                    {specialitesDispo.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Année *</label>
                  <select
                    className={inputClass}
                    value={form.annee}
                    onChange={e => maj('annee', e.target.value)}
                    required
                    disabled={!form.specialite}
                  >
                    <option value="">— Année —</option>
                    {ANNEES.map(a => (
                      <option key={a} value={a}>{a}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <button
                type="button"
                onClick={onFermer}
                className="flex-1 bg-white border-2 border-border text-foreground hover:bg-muted px-4 py-4 rounded-2xl text-sm font-bold transition-colors"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={chargement}
                className="flex-[2] bg-primary hover:bg-primary/90 text-white px-4 py-4 rounded-2xl text-sm font-bold transition-all shadow-xl shadow-primary/20 disabled:opacity-50 hover:scale-[1.02] active:scale-[0.98]"
              >
                {chargement ? 'Enregistrement...' : 'Confirmer la réservation'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
