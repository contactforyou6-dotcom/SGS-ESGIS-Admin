/**
 * Formulaire de création d'une réservation de salle.
 * Accessible uniquement aux enseignants et à l'admin.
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

  // Date minimale : aujourd'hui
  const dateMin = new Date().toISOString().split('T')[0];

  const maj = (champ: string, valeur: string) => {
    setErreur('');
    setForm(prev => {
      const nouveau = { ...prev, [champ]: valeur };
      // Réinitialiser les champs dépendants en cascade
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

  const inputClass = "w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white";
  const labelClass = "block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1";

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* En-tête */}
        <div className="bg-[#0D3B66] text-white px-6 py-4 rounded-t-2xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CalendarPlus size={20} className="text-yellow-400" />
            <h2 className="text-lg font-bold">Nouvelle réservation</h2>
          </div>
          <button onClick={onFermer} className="text-white/70 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        {succes ? (
          <div className="p-8 text-center">
            <CheckCircle size={48} className="text-green-500 mx-auto mb-3" />
            <p className="text-green-700 font-semibold text-lg">Réservation enregistrée !</p>
            <p className="text-gray-500 text-sm mt-1">Le planning est mis à jour.</p>
          </div>
        ) : (
          <form onSubmit={soumettre} className="p-6 space-y-5">
            {erreur && (
              <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{erreur}</span>
              </div>
            )}

            {/* Titre */}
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

            {/* Description */}
            <div>
              <label className={labelClass}>Description (optionnel)</label>
              <textarea
                className={inputClass}
                rows={2}
                placeholder="Détails supplémentaires..."
                value={form.description}
                onChange={e => maj('description', e.target.value)}
              />
            </div>

            {/* Date + Horaires */}
            <div className="grid grid-cols-3 gap-3">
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

            {/* Séparateur */}
            <div className="border-t border-gray-100 pt-2">
              <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-3">
                Affectation de classe (cascade)
              </p>

              {/* Pôle + Salle */}
              <div className="grid grid-cols-2 gap-3">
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
            </div>

            {/* Filière */}
            <div>
              <label className={labelClass}>Filière *</label>
              <select
                className={inputClass}
                value={form.filiere}
                onChange={e => maj('filiere', e.target.value)}
                required
                disabled={!form.pole}
              >
                <option value="">— Choisir une filière —</option>
                {FILIERES.map(f => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>

            {/* Spécialité */}
            <div>
              <label className={labelClass}>Spécialité *</label>
              <select
                className={inputClass}
                value={form.specialite}
                onChange={e => maj('specialite', e.target.value)}
                required
                disabled={!form.filiere}
              >
                <option value="">— Choisir une spécialité —</option>
                {specialitesDispo.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* Année */}
            <div>
              <label className={labelClass}>Année d'études *</label>
              <select
                className={inputClass}
                value={form.annee}
                onChange={e => maj('annee', e.target.value)}
                required
                disabled={!form.specialite}
              >
                <option value="">— Choisir une année —</option>
                {ANNEES.map(a => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>

            {/* Boutons */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onFermer}
                className="flex-1 border border-gray-200 text-gray-600 hover:bg-gray-50 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={chargement}
                className="flex-1 bg-[#0D3B66] hover:bg-blue-800 text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors disabled:opacity-60"
              >
                {chargement ? 'Enregistrement...' : 'Créer la réservation'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
