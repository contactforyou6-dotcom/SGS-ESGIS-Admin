/**
 * Page de gestion des salles SGS-ESGIS v2.0
 * Accessible aux enseignants (consultation) et à l'admin (modification).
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

  const inputClass = "w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="bg-[#0D3B66] text-white px-6 py-4 rounded-t-2xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Plus size={18} className="text-yellow-400" />
            <h2 className="font-bold">Ajouter une salle</h2>
          </div>
          <button onClick={onFermer} className="text-white/70 hover:text-white">
            <X size={20} />
          </button>
        </div>
        <form onSubmit={soumettre} className="p-6 space-y-4">
          {erreur && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">
              <AlertCircle size={15} />
              {erreur}
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Nom de la salle *</label>
            <input type="text" className={inputClass} placeholder="Ex : Salle 301"
              value={form.nom} onChange={e => setForm(p => ({ ...p, nom: e.target.value }))} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Capacité *</label>
              <input type="number" className={inputClass} placeholder="50" min="1"
                value={form.capacite} onChange={e => setForm(p => ({ ...p, capacite: e.target.value }))} required />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Bâtiment *</label>
              <input type="text" className={inputClass} placeholder="Bloc A"
                value={form.batiment} onChange={e => setForm(p => ({ ...p, batiment: e.target.value }))} required />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Campus *</label>
            <select className={inputClass} value={form.campus}
              onChange={e => setForm(p => ({ ...p, campus: e.target.value as Pole }))} required>
              <option value="">— Sélectionner un campus —</option>
              {POLES.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Description</label>
            <textarea className={inputClass} rows={2} placeholder="Informations complémentaires..."
              value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onFermer}
              className="flex-1 border border-gray-200 text-gray-600 hover:bg-gray-50 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors">
              Annuler
            </button>
            <button type="submit"
              className="flex-1 bg-[#0D3B66] hover:bg-blue-800 text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors">
              Ajouter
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
    `px-3 py-1.5 rounded-lg text-sm font-medium transition-all border ${
      actif
        ? 'bg-[#0D3B66] text-white border-[#0D3B66] shadow-sm'
        : 'bg-white text-gray-600 border-gray-200 hover:border-[#0D3B66]'
    }`;

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* En-tête */}
      <div className="bg-[#0D3B66] text-white">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h1 className="text-xl font-bold flex items-center gap-2">
                <Building2 size={22} className="text-yellow-400" />
                Catalogue des salles
              </h1>
              <p className="text-blue-200 text-sm mt-0.5">
                {salles.length} salle{salles.length !== 1 ? 's' : ''} dans 3 campus
              </p>
            </div>
            {session?.role === 'admin' && (
              <button
                onClick={() => setFormulaire(true)}
                className="flex items-center gap-2 bg-yellow-400 hover:bg-yellow-300 text-blue-900 font-semibold px-4 py-2.5 rounded-xl text-sm transition-colors shadow-sm"
              >
                <Plus size={17} />
                Ajouter une salle
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Message */}
        {message && (
          <div className={`flex items-center gap-2 rounded-lg p-3 text-sm mb-4 ${
            message.type === 'succes' ? 'bg-green-50 border border-green-200 text-green-700' : 'bg-red-50 border border-red-200 text-red-700'
          }`}>
            {message.type === 'succes' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
            {message.texte}
          </div>
        )}

        {/* Filtres */}
        <div className="bg-white rounded-xl border border-gray-100 p-4 mb-6 space-y-3">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-2">Campus</p>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setCampus('Tous')} className={filtresBtnCls(campus === 'Tous')}>Tous</button>
              {POLES.map(p => (
                <button key={p} onClick={() => setCampus(p)} className={filtresBtnCls(campus === p)}>{p}</button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-2">Statut</p>
            <div className="flex flex-wrap gap-2">
              {(['Tous', 'Disponible', 'Indisponible'] as const).map(s => (
                <button key={s} onClick={() => setStatut(s)} className={filtresBtnCls(statut === s)}>{s}</button>
              ))}
            </div>
          </div>
        </div>

        {/* Grille des salles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {sallesFiltrees.map(s => (
            <div key={s.id} className={`bg-white rounded-xl border p-4 shadow-sm transition-all ${
              s.statut === 'Indisponible' ? 'border-red-100 opacity-75' : 'border-gray-100 hover:shadow-md'
            }`}>
              {/* Statut badge */}
              <div className="flex items-center justify-between mb-3">
                <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${
                  s.statut === 'Disponible' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                  {s.statut === 'Disponible' ? <CheckCircle size={10} /> : <XCircle size={10} />}
                  {s.statut}
                </span>
                {session?.role === 'admin' && (
                  <button
                    onClick={() => toggleStatut(s)}
                    className={`text-xs px-2 py-1 rounded-lg font-medium transition-colors ${
                      s.statut === 'Disponible'
                        ? 'bg-red-50 text-red-600 hover:bg-red-100'
                        : 'bg-green-50 text-green-600 hover:bg-green-100'
                    }`}
                  >
                    {s.statut === 'Disponible' ? 'Désactiver' : 'Réactiver'}
                  </button>
                )}
              </div>

              <h3 className="font-semibold text-gray-800 text-base mb-1">{s.nom}</h3>
              {s.description && (
                <p className="text-xs text-gray-500 mb-2 line-clamp-2">{s.description}</p>
              )}

              <div className="space-y-1.5 text-xs text-gray-600">
                <div className="flex items-center gap-1.5">
                  <MapPin size={12} className="text-[#0D3B66]" />
                  <span>{s.batiment} · {s.campus}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Users size={12} className="text-[#0D3B66]" />
                  <span>Capacité : <span className="font-semibold">{s.capacite}</span> personnes</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {sallesFiltrees.length === 0 && (
          <div className="text-center py-20 text-gray-400">
            <Building2 size={48} className="mx-auto mb-3 opacity-30" />
            <p className="font-medium text-gray-500">Aucune salle trouvée</p>
            <p className="text-sm mt-1">Modifiez vos filtres pour afficher plus de résultats.</p>
          </div>
        )}
      </div>

      {formulaire && (
        <FormulaireAjoutSalle
          onFermer={() => setFormulaire(false)}
          onSuccess={actualiser}
        />
      )}
    </div>
  );
}
