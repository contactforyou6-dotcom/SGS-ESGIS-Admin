/**
 * Composant de filtrage en cascade à 4 niveaux.
 */

import { POLES, FILIERES, SPECIALITES_PAR_FILIERE, ANNEES, Pole, Filiere, Annee } from '@/store/sgs-store';
import { ChevronRight, X, Filter } from 'lucide-react';

export interface FiltreActif {
  pole?: Pole;
  filiere?: Filiere;
  specialite?: string;
  annee?: Annee;
}

interface FilterCascadeProps {
  filtre: FiltreActif;
  onFiltreChange: (filtre: FiltreActif) => void;
  verrouille?: boolean;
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
    <div className="bg-card rounded-3xl shadow-sm border border-card-border p-5 space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-border">
        <h3 className="text-sm font-extrabold text-foreground uppercase tracking-widest flex items-center gap-2">
          <Filter size={18} className="text-primary" />
          Filtrer
        </h3>
        {aBadge && !verrouille && (
          <button
            onClick={reinitialiser}
            className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest bg-red-50 text-red-600 hover:bg-red-100 px-2.5 py-1.5 rounded-lg transition-colors"
          >
            <X size={14} />
            Réinitialiser
          </button>
        )}
        {verrouille && (
          <span className="text-[10px] font-bold uppercase tracking-widest text-green-700 bg-green-100 px-2.5 py-1.5 rounded-lg">
            Profil actif
          </span>
        )}
      </div>

      <div className="space-y-5">
        <div>
          <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3 block">
            1. Pôle (Campus)
          </label>
          <div className="flex flex-wrap gap-2">
            {POLES.map((pole) => (
              <button
                key={pole}
                onClick={() => selectionnerPole(pole)}
                disabled={verrouille}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border-2 ${
                  filtre.pole === pole
                    ? 'bg-primary text-white border-primary shadow-md'
                    : 'bg-background text-muted-foreground border-border hover:border-primary/40 hover:text-foreground'
                } ${verrouille ? 'cursor-default opacity-80' : 'cursor-pointer'}`}
              >
                {pole}
              </button>
            ))}
          </div>
        </div>

        {filtre.pole && (
          <div className="animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="flex items-center gap-2 text-primary/40 mb-3">
              <ChevronRight size={16} />
              <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                2. Filière
              </label>
            </div>
            <div className="flex flex-wrap gap-2">
              {FILIERES.map((filiere) => (
                <button
                  key={filiere}
                  onClick={() => selectionnerFiliere(filiere)}
                  disabled={verrouille}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border-2 ${
                    filtre.filiere === filiere
                      ? 'bg-[#B45309] text-white border-[#B45309] shadow-md'
                      : 'bg-background text-muted-foreground border-border hover:border-[#B45309]/40 hover:text-foreground'
                  } ${verrouille ? 'cursor-default opacity-80' : 'cursor-pointer'}`}
                >
                  {filiere}
                </button>
              ))}
            </div>
          </div>
        )}

        {filtre.filiere && specialitesDispo.length > 0 && (
          <div className="animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="flex items-center gap-2 text-primary/40 mb-3">
              <ChevronRight size={16} />
              <ChevronRight size={16} className="-ml-3" />
              <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                3. Spécialité
              </label>
            </div>
            <div className="flex flex-wrap gap-2">
              {specialitesDispo.map((spec) => (
                <button
                  key={spec}
                  onClick={() => selectionnerSpecialite(spec)}
                  disabled={verrouille}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border-2 ${
                    filtre.specialite === spec
                      ? 'bg-secondary text-white border-secondary shadow-md'
                      : 'bg-background text-muted-foreground border-border hover:border-secondary/40 hover:text-foreground'
                  } ${verrouille ? 'cursor-default opacity-80' : 'cursor-pointer'}`}
                >
                  {spec}
                </button>
              ))}
            </div>
          </div>
        )}

        {filtre.specialite && (
          <div className="animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="flex items-center gap-2 text-primary/40 mb-3">
              <ChevronRight size={16} />
              <ChevronRight size={16} className="-ml-3" />
              <ChevronRight size={16} className="-ml-3" />
              <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                4. Année
              </label>
            </div>
            <div className="flex flex-wrap gap-2">
              {ANNEES.map((annee) => (
                <button
                  key={annee}
                  onClick={() => selectionnerAnnee(annee)}
                  disabled={verrouille}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border-2 ${
                    filtre.annee === annee
                      ? 'bg-[#1E1B4B] text-white border-[#1E1B4B] shadow-md'
                      : 'bg-background text-muted-foreground border-border hover:border-[#1E1B4B]/40 hover:text-foreground'
                  } ${verrouille ? 'cursor-default opacity-80' : 'cursor-pointer'}`}
                >
                  {annee}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {aBadge && (
        <div className="bg-primary/5 rounded-2xl p-4 text-xs text-primary border border-primary/10 font-bold flex flex-col gap-2">
          <span className="uppercase tracking-widest text-[10px] opacity-70">Sélection :</span>
          <span className="leading-relaxed">
            {[filtre.pole, filtre.filiere, filtre.specialite, filtre.annee]
              .filter(Boolean)
              .join(' › ')}
          </span>
        </div>
      )}
    </div>
  );
}
