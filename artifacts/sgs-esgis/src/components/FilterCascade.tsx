/**
 * Composant de filtrage en cascade à 4 niveaux :
 * Pôle → Filière → Spécialité → Année
 *
 * Pour les étudiants connectés, le filtre est pré-rempli et verrouillé.
 * Pour les visiteurs/enseignants, les boutons permettent une navigation manuelle.
 */

import { POLES, FILIERES, SPECIALITES_PAR_FILIERE, ANNEES, Pole, Filiere, Annee } from '@/store/sgs-store';
import { ChevronRight, X } from 'lucide-react';

export interface FiltreActif {
  pole?: Pole;
  filiere?: Filiere;
  specialite?: string;
  annee?: Annee;
}

interface FilterCascadeProps {
  filtre: FiltreActif;
  onFiltreChange: (filtre: FiltreActif) => void;
  verrouille?: boolean; // Pour les étudiants (profil automatique)
}

export function FilterCascade({ filtre, onFiltreChange, verrouille = false }: FilterCascadeProps) {
  const specialitesDispo = filtre.filiere ? SPECIALITES_PAR_FILIERE[filtre.filiere] : [];

  const reinitialiser = () => onFiltreChange({});

  const selectionnerPole = (pole: Pole) => {
    if (verrouille) return;
    if (filtre.pole === pole) {
      onFiltreChange({});
    } else {
      onFiltreChange({ pole });
    }
  };

  const selectionnerFiliere = (filiere: Filiere) => {
    if (verrouille) return;
    if (filtre.filiere === filiere) {
      onFiltreChange({ pole: filtre.pole });
    } else {
      onFiltreChange({ pole: filtre.pole, filiere });
    }
  };

  const selectionnerSpecialite = (specialite: string) => {
    if (verrouille) return;
    if (filtre.specialite === specialite) {
      onFiltreChange({ pole: filtre.pole, filiere: filtre.filiere });
    } else {
      onFiltreChange({ pole: filtre.pole, filiere: filtre.filiere, specialite });
    }
  };

  const selectionnerAnnee = (annee: Annee) => {
    if (verrouille) return;
    if (filtre.annee === annee) {
      onFiltreChange({ pole: filtre.pole, filiere: filtre.filiere, specialite: filtre.specialite });
    } else {
      onFiltreChange({ ...filtre, annee });
    }
  };

  const aBadge = filtre.pole || filtre.filiere || filtre.specialite || filtre.annee;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 space-y-4">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[#0D3B66] uppercase tracking-wide">
          Filtrer le planning
        </h3>
        {aBadge && !verrouille && (
          <button
            onClick={reinitialiser}
            className="flex items-center gap-1 text-xs text-gray-500 hover:text-red-500 transition-colors"
          >
            <X size={13} />
            Réinitialiser
          </button>
        )}
        {verrouille && (
          <span className="text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
            Profil automatique
          </span>
        )}
      </div>

      {/* Niveau 1 : Pôles */}
      <div>
        <label className="text-xs text-gray-500 uppercase tracking-wide mb-2 block">
          Niveau 1 — Pôle (Campus)
        </label>
        <div className="flex flex-wrap gap-2">
          {POLES.map((pole) => (
            <button
              key={pole}
              onClick={() => selectionnerPole(pole)}
              disabled={verrouille}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all border ${
                filtre.pole === pole
                  ? 'bg-[#0D3B66] text-white border-[#0D3B66] shadow-sm'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-[#0D3B66] hover:text-[#0D3B66]'
              } ${verrouille ? 'cursor-default opacity-80' : 'cursor-pointer'}`}
            >
              {pole}
            </button>
          ))}
        </div>
      </div>

      {/* Niveau 2 : Filières (visible si pôle sélectionné) */}
      {filtre.pole && (
        <div>
          <div className="flex items-center gap-1 text-gray-400 mb-2">
            <ChevronRight size={14} />
            <label className="text-xs text-gray-500 uppercase tracking-wide">
              Niveau 2 — Filière
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            {FILIERES.map((filiere) => (
              <button
                key={filiere}
                onClick={() => selectionnerFiliere(filiere)}
                disabled={verrouille}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all border ${
                  filtre.filiere === filiere
                    ? 'bg-yellow-400 text-blue-900 border-yellow-400 shadow-sm'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-yellow-400 hover:text-yellow-700'
                } ${verrouille ? 'cursor-default opacity-80' : 'cursor-pointer'}`}
              >
                {filiere}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Niveau 3 : Spécialités (visible si filière sélectionnée) */}
      {filtre.filiere && specialitesDispo.length > 0 && (
        <div>
          <div className="flex items-center gap-1 text-gray-400 mb-2">
            <ChevronRight size={14} />
            <ChevronRight size={14} className="-ml-2" />
            <label className="text-xs text-gray-500 uppercase tracking-wide">
              Niveau 3 — Spécialité
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            {specialitesDispo.map((spec) => (
              <button
                key={spec}
                onClick={() => selectionnerSpecialite(spec)}
                disabled={verrouille}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all border ${
                  filtre.specialite === spec
                    ? 'bg-blue-100 text-blue-800 border-blue-300 shadow-sm'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300 hover:text-blue-700'
                } ${verrouille ? 'cursor-default opacity-80' : 'cursor-pointer'}`}
              >
                {spec}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Niveau 4 : Années (visible si spécialité sélectionnée) */}
      {filtre.specialite && (
        <div>
          <div className="flex items-center gap-1 text-gray-400 mb-2">
            <ChevronRight size={14} />
            <ChevronRight size={14} className="-ml-2" />
            <ChevronRight size={14} className="-ml-2" />
            <label className="text-xs text-gray-500 uppercase tracking-wide">
              Niveau 4 — Année d'études
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            {ANNEES.map((annee) => (
              <button
                key={annee}
                onClick={() => selectionnerAnnee(annee)}
                disabled={verrouille}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all border ${
                  filtre.annee === annee
                    ? 'bg-green-100 text-green-800 border-green-300 shadow-sm'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-green-300 hover:text-green-700'
                } ${verrouille ? 'cursor-default opacity-80' : 'cursor-pointer'}`}
              >
                {annee}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Résumé du filtre actif */}
      {aBadge && (
        <div className="bg-blue-50 rounded-lg p-3 text-xs text-blue-700 border border-blue-100">
          <span className="font-semibold">Filtre actif : </span>
          {[filtre.pole, filtre.filiere, filtre.specialite, filtre.annee]
            .filter(Boolean)
            .join(' › ')}
        </div>
      )}
    </div>
  );
}
