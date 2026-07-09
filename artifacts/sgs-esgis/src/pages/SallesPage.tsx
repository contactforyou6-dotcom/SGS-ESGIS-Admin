/**
 * Page de gestion des salles SGS-ESGIS v2.0
 */

import { useState } from 'react';
import {
  getSalles, getSession, mettreAJourStatutSalle, ajouterSalle,
  Salle, POLES, Pole, StatutSalle
} from '@/store/sgs-store';
import {
  Building2, CheckCircle, XCircle, Plus, MapPin,
  Users, AlertCircle, X
} from 'lucide-react';

function FormulaireAjoutSalle({ onFermer, onSuccess }: { onFermer: () => void; onSuccess: () => void }) {
  const session = getSession();
  const [form, setForm] = useState({
    nom: '', capacite: '', batiment: '', campus: '' as Pole | '', description: ''
  });
  const [erreur, setErreur] = useState('');

  const soumettre = (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    if (!form.nom || !form.capacite || !form.batiment || !form.campus) {
      setErreur('Tous les champs obligatoires doivent être remplis.');
      return;
    }
    const res = ajouterSalle({
      nom: form.nom,
      capacite: parseInt(form.capacite),
      batiment: form.batiment,
      campus: form.campus as Pole,
      statut: 'Disponible',
      description: form.description || undefined,
    }, session);
    if (res.succes) {
      onSuccess();
      onFermer();
    } else {
      setErreur(res.erreur || 'Erreur.');
    }
  };

  const inputClass = "w-full bg-background border-2 border-border rounded-xl px-4 py-3 text-sm font-semibold transition-all focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary placeholder:font-medium";

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card rounded-3xl shadow-2xl w-full max-w-lg border border-border animate-in zoom-in-95 duration-200">
        <div className="bg-gradient-to-r from-primary to-secondary text-white px-6 py-5 rounded-t-3xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-xl backdrop-blur-sm"><Plus size={20} /></div>
            <h2 className="font-extrabold text-lg tracking-tight">Ajouter une salle</h2>
          </div>
          <button onClick={onFermer} className="text-white/70 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>
        <form onSubmit={soumettre} className="p-6 sm:p-8 space-y-5">
          {erreur && (
            <div className="flex items-start gap-3 bg-red-50 border border-red-100 text-red-700 rounded-2xl p-4 text-sm font-semibold">
              <AlertCircle size={20} className="shrink-0 text-red-500 mt-0.5" />
              {erreur}
            </div>
          )}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-foreground uppercase tracking-widest">Nom de la salle *</label>
            <input type="text" className={inputClass} placeholder="Ex : Salle 301"
              value={form.nom} onChange={e => setForm(p => ({ ...p, nom: e.target.value }))} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-foreground uppercase tracking-widest">Capacité *</label>
              <input type="number" className={inputClass} placeholder="50" min="1"
                value={form.capacite} onChange={e => setForm(p => ({ ...p, capacite: e.target.value }))} required />
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-bold text-foreground uppercase tracking-widest">Bâtiment *</label>
              <input type="text" className={inputClass} placeholder="Bloc A"
                value={form.batiment} onChange={e => setForm(p => ({ ...p, batiment: e.target.value }))} required />
            </div>
          </div>
          <div className="space-y-2">
            <label className="block text-xs font-bold text-foreground uppercase tracking-widest">Campus *</label>
            <select className={inputClass} value={form.campus}
              onChange={e => setForm(p => ({ ...p, campus: e.target.value as Pole }))} required>
              <option value="">— Sélectionner un campus —</option>
              {POLES.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div className="space-y-2">
            <label className="block text-xs font-bold text-foreground uppercase tracking-widest">Description</label>
            <textarea className={inputClass} rows={2} placeholder="Matériel disponible..."
              value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
          </div>
          <div className="flex gap-4 pt-4">
            <button type="button" onClick={onFermer}
              className="flex-1 border-2 border-border bg-white text-foreground hover:bg-muted px-4 py-3.5 rounded-2xl text-sm font-bold transition-colors">
              Annuler
            </button>
            <button type="submit"
              className="flex-1 bg-primary hover:bg-primary/90 text-white px-4 py-3.5 rounded-2xl text-sm font-bold transition-all shadow-lg shadow-primary/20 hover:scale-[1.02]">
              Ajouter la salle
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function SallesPage() {
  const session = getSession();
  const [salles, setSalles] = useState<Salle[]>(() => getSalles());
  const [campus, setCampus] = useState<Pole | 'Tous'>('Tous');
  const [statut, setStatut] = useState<StatutSalle | 'Tous'>('Tous');
  const [formulaire, setFormulaire] = useState(false);
  const [message, setMessage] = useState<{ type: 'succes' | 'erreur'; texte: string } | null>(null);

  const actualiser = () => setSalles(getSalles());

  const afficherMessage = (type: 'succes' | 'erreur', texte: string) => {
    setMessage({ type, texte });
    setTimeout(() => setMessage(null), 3000);
  };

  const toggleStatut = (salle: Salle) => {
    if (!session || session.role !== 'admin') return;
    const nv = salle.statut === 'Disponible' ? 'Indisponible' : 'Disponible';
    const res = mettreAJourStatutSalle(salle.id, nv, session);
    if (res.succes) {
      actualiser();
      afficherMessage('succes', `"${salle.nom}" est maintenant ${nv}.`);
    } else {
      afficherMessage('erreur', res.erreur || 'Erreur.');
    }
  };

  const sallesFiltrees = salles.filter(s =>
    (campus === 'Tous' || s.campus === campus) &&
    (statut === 'Tous' || s.statut === statut)
  );

  const filtresBtnCls = (actif: boolean) =>
    `px-4 py-2 rounded-xl text-sm font-bold transition-all border-2 ${
      actif
        ? 'bg-primary text-white border-primary shadow-md'
        : 'bg-white text-muted-foreground border-border hover:border-primary/30 hover:text-foreground'
    }`;

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-foreground tracking-tight">Salles</h1>
          <p className="text-muted-foreground font-medium mt-2 text-base">
            Consultez le catalogue et la disponibilité des espaces.
          </p>
        </div>
        {session?.role === 'admin' && (
          <button
            onClick={() => setFormulaire(true)}
            className="flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white font-bold px-6 py-3.5 rounded-2xl text-sm transition-all shadow-xl shadow-primary/20 shrink-0 hover:scale-[1.02]"
          >
            <Plus size={20} />
            Ajouter une salle
          </button>
        )}
      </div>

      {message && (
        <div className={`flex items-center gap-3 rounded-2xl p-4 text-sm font-bold shadow-sm ${
          message.type === 'succes' ? 'bg-green-50 border border-green-200 text-green-700' : 'bg-red-50 border border-red-200 text-red-700'
        }`}>
          {message.type === 'succes' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
          {message.texte}
        </div>
      )}

      <div className="bg-card rounded-3xl border border-card-border p-6 space-y-5 shadow-sm">
        <div>
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">Filtrer par Campus</p>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setCampus('Tous')} className={filtresBtnCls(campus === 'Tous')}>Tous</button>
            {POLES.map(p => (
              <button key={p} onClick={() => setCampus(p)} className={filtresBtnCls(campus === p)}>{p}</button>
            ))}
          </div>
        </div>
        <div className="pt-5 border-t border-border">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">Statut actuel</p>
          <div className="flex flex-wrap gap-2">
            {(['Tous', 'Disponible', 'Indisponible'] as const).map(s => (
              <button key={s} onClick={() => setStatut(s)} className={filtresBtnCls(statut === s)}>{s}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {sallesFiltrees.map(s => (
          <div key={s.id} className={`bg-card rounded-3xl border p-5 transition-all flex flex-col h-full ${
            s.statut === 'Indisponible' 
              ? 'border-red-100 opacity-80' 
              : 'border-card-border shadow-sm hover:shadow-xl hover:shadow-black/5 hover:-translate-y-1'
          }`}>
            <div className="flex items-start justify-between mb-4">
              <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl uppercase tracking-wide ${
                s.statut === 'Disponible' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
              }`}>
                {s.statut === 'Disponible' ? <CheckCircle size={14} /> : <XCircle size={14} />}
                {s.statut}
              </span>
              {session?.role === 'admin' && (
                <button
                  onClick={() => toggleStatut(s)}
                  className={`text-xs px-3 py-1.5 rounded-xl font-bold transition-all shadow-sm ${
                    s.statut === 'Disponible'
                      ? 'bg-white border border-border text-red-600 hover:bg-red-50'
                      : 'bg-white border border-border text-green-600 hover:bg-green-50'
                  }`}
                >
                  {s.statut === 'Disponible' ? 'Désactiver' : 'Réactiver'}
                </button>
              )}
            </div>

            <h3 className="font-extrabold text-foreground text-xl mb-1">{s.nom}</h3>
            {s.description && (
              <p className="text-sm font-medium text-muted-foreground mb-4 line-clamp-2">{s.description}</p>
            )}

            <div className="space-y-3 mt-auto pt-4 border-t border-border">
              <div className="flex items-center gap-3 text-sm font-semibold text-foreground">
                <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <MapPin size={16} />
                </div>
                <span>{s.batiment} · {s.campus}</span>
              </div>
              <div className="flex items-center gap-3 text-sm font-semibold text-foreground">
                <div className="w-8 h-8 rounded-lg bg-accent/20 text-[#B45309] flex items-center justify-center shrink-0">
                  <Users size={16} />
                </div>
                <span>Capacité : <span className="font-bold text-lg">{s.capacite}</span></span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {sallesFiltrees.length === 0 && (
        <div className="text-center py-32 bg-white rounded-3xl border border-border border-dashed">
          <Building2 size={64} className="mx-auto mb-4 text-muted-foreground/30" />
          <p className="text-xl font-extrabold text-foreground mb-2">Aucune salle trouvée</p>
          <p className="text-muted-foreground font-medium max-w-sm mx-auto">
            Il n'y a pas de salles correspondant à vos critères. Modifiez vos filtres.
          </p>
        </div>
      )}

      {formulaire && (
        <FormulaireAjoutSalle
          onFermer={() => setFormulaire(false)}
          onSuccess={actualiser}
        />
      )}
    </div>
  );
}
