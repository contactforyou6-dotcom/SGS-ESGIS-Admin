/**
 * Tableau de bord Administrateur SGS-ESGIS v2.0
 * Onglets :
 *  - Statistiques   : occupation par campus
 *  - Clés Enseignants : génération et gestion des paires matricule/clé
 *  - Salles         : statut des salles (Disponible / Indisponible)
 *  - Utilisateurs   : liste des comptes inscrits
 *  - Maintenance    : purge de l'historique
 */

import { useState, useCallback } from 'react';
import {
  getSession, getStatistiquesParCampus, getUtilisateurs,
  mettreAJourStatutSalle, getSalles, purgerHistorique,
  getClesEnseignants, genererCleEnseignant, supprimerCleEnseignant,
  mettreAJourNoteCle,
  StatsCampus, Utilisateur, Salle, CleEnseignant,
} from '@/store/sgs-store';
import {
  LayoutDashboard, Users, Building2, Trash2,
  CheckCircle, XCircle, AlertTriangle, RefreshCw,
  BarChart3, MapPin, GraduationCap, KeyRound, Plus,
  Copy, Check, Pencil, ShieldCheck, ShieldOff, Eye, EyeOff,
} from 'lucide-react';

type Onglet = 'stats' | 'cles' | 'salles' | 'utilisateurs' | 'maintenance';

// ── Petit composant : bouton copier dans le presse-papier ──
function BoutonCopier({ texte }: { texte: string }) {
  const [copie, setCopie] = useState(false);
  const copier = () => {
    navigator.clipboard.writeText(texte).then(() => {
      setCopie(true);
      setTimeout(() => setCopie(false), 2000);
    });
  };
  return (
    <button
      onClick={copier}
      title="Copier"
      className={`p-1.5 rounded-md transition-colors ${
        copie ? 'text-green-600 bg-green-50' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
      }`}
    >
      {copie ? <Check size={13} /> : <Copy size={13} />}
    </button>
  );
}

// ── Section : Gestion des clés enseignants ──
function OngletClesEnseignants({ onMessage }: { onMessage: (t: 'succes'|'erreur', msg: string) => void }) {
  const session = getSession();
  const [cles, setCles] = useState<CleEnseignant[]>(() =>
    session ? getClesEnseignants(session) : []
  );
  const [note, setNote] = useState('');
  const [generant, setGenerant] = useState(false);
  const [noteEnEdition, setNoteEnEdition] = useState<Record<string, string>>({});
  const [editMode, setEditMode] = useState<Record<string, boolean>>({});
  const [afficherCles, setAfficherCles] = useState<Record<string, boolean>>({});
  const [filtre, setFiltre] = useState<'toutes' | 'disponibles' | 'utilisees'>('toutes');

  const actualiser = () => {
    if (session) setCles(getClesEnseignants(session));
  };

  const handleGenerer = () => {
    if (!session) return;
    setGenerant(true);
    const res = genererCleEnseignant(note.trim() || undefined, session);
    setGenerant(false);
    if (res.succes && res.cle) {
      onMessage('succes', `Clé générée : ${res.cle.matricule} / ${res.cle.cleSecrete}`);
      setNote('');
      actualiser();
    } else {
      onMessage('erreur', res.erreur || 'Erreur lors de la génération.');
    }
  };

  const handleSupprimer = (id: string) => {
    if (!session) return;
    const res = supprimerCleEnseignant(id, session);
    if (res.succes) {
      onMessage('succes', 'Clé supprimée.');
      actualiser();
    } else {
      onMessage('erreur', res.erreur || 'Erreur.');
    }
  };

  const handleSauvegarderNote = (id: string) => {
    if (!session) return;
    const res = mettreAJourNoteCle(id, noteEnEdition[id] || '', session);
    if (res.succes) {
      setEditMode(p => ({ ...p, [id]: false }));
      actualiser();
    } else {
      onMessage('erreur', res.erreur || 'Erreur.');
    }
  };

  const clesFiltrees = cles.filter(c => {
    if (filtre === 'disponibles') return !c.utilisee;
    if (filtre === 'utilisees') return c.utilisee;
    return true;
  }).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const nbDispo   = cles.filter(c => !c.utilisee).length;
  const nbUtilise = cles.filter(c => c.utilisee).length;

  return (
    <div className="space-y-6">
      {/* Zone de génération */}
      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
          <Plus size={16} className="text-[#0D3B66]" />
          Générer une nouvelle paire matricule / clé secrète
        </h3>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            className="flex-1 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Note optionnelle (ex : Pour Mme AGBEKO, Département Informatique)"
            value={note}
            onChange={e => setNote(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleGenerer()}
          />
          <button
            onClick={handleGenerer}
            disabled={generant}
            className="flex items-center gap-2 bg-[#0D3B66] hover:bg-blue-800 text-white font-semibold px-5 py-2.5 rounded-lg text-sm transition-colors disabled:opacity-60 whitespace-nowrap"
          >
            <KeyRound size={16} />
            {generant ? 'Génération...' : 'Générer'}
          </button>
        </div>

        <p className="text-xs text-gray-400 mt-2">
          Le matricule sera au format <span className="font-mono">ENS-{new Date().getFullYear()}-NNN</span> et la clé au format <span className="font-mono">CLE-XXXX-XXXX-XXXX</span>.
          Chaque paire est unique et à usage unique — une fois consommée lors de l'inscription, elle ne peut plus être réutilisée.
        </p>
      </div>

      {/* Tableau de bord rapide */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-xl border border-gray-100 p-4 text-center">
          <p className="text-2xl font-bold text-[#0D3B66]">{cles.length}</p>
          <p className="text-xs text-gray-500 mt-0.5">Total généré</p>
        </div>
        <div className="bg-white rounded-xl border border-green-100 p-4 text-center">
          <p className="text-2xl font-bold text-green-600">{nbDispo}</p>
          <p className="text-xs text-gray-500 mt-0.5">Disponibles</p>
        </div>
        <div className="bg-white rounded-xl border border-blue-100 p-4 text-center">
          <p className="text-2xl font-bold text-blue-600">{nbUtilise}</p>
          <p className="text-xs text-gray-500 mt-0.5">Utilisées</p>
        </div>
      </div>

      {/* Filtres + liste */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        {/* Barre de filtres */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-50">
          <div className="flex gap-1">
            {(['toutes', 'disponibles', 'utilisees'] as const).map(f => (
              <button
                key={f}
                onClick={() => setFiltre(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors capitalize ${
                  filtre === f ? 'bg-[#0D3B66] text-white' : 'text-gray-500 hover:bg-gray-50'
                }`}
              >
                {f === 'toutes' ? 'Toutes' : f === 'disponibles' ? 'Disponibles' : 'Utilisées'}
                <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-xs ${
                  filtre === f ? 'bg-blue-900 text-blue-200' : 'bg-gray-100 text-gray-500'
                }`}>
                  {f === 'toutes' ? cles.length : f === 'disponibles' ? nbDispo : nbUtilise}
                </span>
              </button>
            ))}
          </div>
          <button onClick={actualiser} className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-50">
            <RefreshCw size={14} />
          </button>
        </div>

        {clesFiltrees.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <KeyRound size={36} className="mx-auto mb-2 opacity-30" />
            <p className="text-sm">Aucune clé {filtre !== 'toutes' ? `(${filtre})` : ''}. Utilisez le bouton "Générer" ci-dessus.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {clesFiltrees.map(c => {
              const cleVisible = afficherCles[c.id];
              const enEdition = editMode[c.id];
              return (
                <div key={c.id} className={`px-4 py-3.5 hover:bg-gray-50/50 transition-colors ${c.utilisee ? 'opacity-70' : ''}`}>
                  <div className="flex items-start gap-3">
                    {/* Icône statut */}
                    <div className={`shrink-0 mt-0.5 p-1.5 rounded-lg ${c.utilisee ? 'bg-blue-50' : 'bg-green-50'}`}>
                      {c.utilisee
                        ? <ShieldOff size={15} className="text-blue-500" />
                        : <ShieldCheck size={15} className="text-green-500" />
                      }
                    </div>

                    {/* Contenu principal */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        {/* Matricule */}
                        <div className="flex items-center gap-1 bg-[#0D3B66]/5 border border-[#0D3B66]/10 rounded-lg px-2 py-1">
                          <span className="font-mono text-sm font-bold text-[#0D3B66]">{c.matricule}</span>
                          <BoutonCopier texte={c.matricule} />
                        </div>

                        {/* Clé secrète (masquée par défaut) */}
                        <div className="flex items-center gap-1 bg-yellow-50 border border-yellow-200 rounded-lg px-2 py-1">
                          <span className={`font-mono text-sm font-bold text-yellow-700 ${!cleVisible ? 'blur-sm select-none' : ''}`}>
                            {c.cleSecrete}
                          </span>
                          <button
                            onClick={() => setAfficherCles(p => ({ ...p, [c.id]: !cleVisible }))}
                            className="text-yellow-500 hover:text-yellow-700 p-0.5"
                            title={cleVisible ? 'Masquer' : 'Révéler'}
                          >
                            {cleVisible ? <EyeOff size={13} /> : <Eye size={13} />}
                          </button>
                          {cleVisible && <BoutonCopier texte={c.cleSecrete} />}
                        </div>

                        {/* Badge statut */}
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                          c.utilisee ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                        }`}>
                          {c.utilisee ? 'Utilisée' : 'Disponible'}
                        </span>
                      </div>

                      {/* Note */}
                      <div className="mt-1.5">
                        {enEdition ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              className="flex-1 text-xs border border-gray-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-400"
                              value={noteEnEdition[c.id] ?? c.note ?? ''}
                              onChange={e => setNoteEnEdition(p => ({ ...p, [c.id]: e.target.value }))}
                              placeholder="Ajouter une note..."
                              autoFocus
                            />
                            <button
                              onClick={() => handleSauvegarderNote(c.id)}
                              className="text-xs bg-green-600 text-white px-2 py-1 rounded font-medium hover:bg-green-700"
                            >
                              OK
                            </button>
                            <button
                              onClick={() => setEditMode(p => ({ ...p, [c.id]: false }))}
                              className="text-xs text-gray-400 hover:text-gray-600"
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs text-gray-500 italic">
                              {c.note || 'Aucune note'}
                            </span>
                            <button
                              onClick={() => {
                                setNoteEnEdition(p => ({ ...p, [c.id]: c.note || '' }));
                                setEditMode(p => ({ ...p, [c.id]: true }));
                              }}
                              className="text-gray-300 hover:text-gray-500"
                              title="Modifier la note"
                            >
                              <Pencil size={11} />
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Date + info usage */}
                      <div className="mt-1 text-xs text-gray-400">
                        Générée le {new Date(c.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
                        {c.utilisee && ' · Compte créé'}
                      </div>
                    </div>

                    {/* Action supprimer (uniquement si non utilisée) */}
                    {!c.utilisee && (
                      <ConfirmDelete onConfirm={() => handleSupprimer(c.id)} />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Légende d'utilisation */}
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm text-blue-700">
        <p className="font-semibold mb-1">📋 Comment distribuer une clé à un enseignant ?</p>
        <ol className="list-decimal list-inside space-y-1 text-xs text-blue-600">
          <li>Générez une paire ci-dessus (avec une note pour vous rappeler à qui elle est destinée).</li>
          <li>Révélez la clé et copiez <strong>le matricule</strong> et <strong>la clé secrète</strong> ensemble.</li>
          <li>Transmettez-les à l'enseignant par canal sécurisé (papier, email chiffré, etc.).</li>
          <li>L'enseignant saisit exactement ces deux valeurs lors de son inscription.</li>
          <li>Une fois utilisée, la paire est verrouillée — elle ne peut plus être réutilisée.</li>
        </ol>
      </div>
    </div>
  );
}

// Bouton de suppression avec double-clic de confirmation
function ConfirmDelete({ onConfirm }: { onConfirm: () => void }) {
  const [etape, setEtape] = useState<'idle' | 'confirm'>('idle');

  const handleClick = () => {
    if (etape === 'idle') {
      setEtape('confirm');
      setTimeout(() => setEtape('idle'), 3500);
    } else {
      onConfirm();
    }
  };

  return (
    <button
      onClick={handleClick}
      className={`shrink-0 p-1.5 rounded-lg text-xs transition-colors ${
        etape === 'confirm'
          ? 'bg-red-500 text-white animate-pulse'
          : 'text-gray-300 hover:text-red-500 hover:bg-red-50'
      }`}
      title={etape === 'confirm' ? 'Confirmer la suppression' : 'Supprimer cette clé'}
    >
      <Trash2 size={14} />
    </button>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// COMPOSANT PRINCIPAL
// ─────────────────────────────────────────────────────────────────────────────

export function AdminPage() {
  const session = getSession();
  const [onglet, setOnglet] = useState<Onglet>('stats');
  const [stats, setStats] = useState<StatsCampus[]>(() => getStatistiquesParCampus());
  const [salles, setSalles] = useState<Salle[]>(() => getSalles());
  const [utilisateurs, setUtilisateurs] = useState<Utilisateur[]>(() =>
    session ? getUtilisateurs(session) : []
  );
  const [message, setMessage] = useState<{ type: 'succes' | 'erreur'; texte: string } | null>(null);
  const [confirmPurge, setConfirmPurge] = useState(false);

  const afficherMessage = (type: 'succes' | 'erreur', texte: string) => {
    setMessage({ type, texte });
    setTimeout(() => setMessage(null), 4500);
  };

  const actualiser = useCallback(() => {
    setStats(getStatistiquesParCampus());
    setSalles(getSalles());
    if (session) setUtilisateurs(getUtilisateurs(session));
  }, [session]);

  const toggleStatutSalle = (salleId: string, statutActuel: string) => {
    if (!session) return;
    const nouveauStatut = statutActuel === 'Disponible' ? 'Indisponible' : 'Disponible';
    const res = mettreAJourStatutSalle(salleId, nouveauStatut, session);
    if (res.succes) {
      afficherMessage('succes', `Salle mise à jour : ${nouveauStatut}`);
      actualiser();
    } else {
      afficherMessage('erreur', res.erreur || 'Erreur.');
    }
  };

  const handlePurge = () => {
    if (!session) return;
    if (!confirmPurge) {
      setConfirmPurge(true);
      setTimeout(() => setConfirmPurge(false), 4000);
      return;
    }
    const res = purgerHistorique(session);
    if (res.succes) {
      afficherMessage('succes', 'Historique purgé avec succès.');
      setConfirmPurge(false);
      actualiser();
    } else {
      afficherMessage('erreur', res.erreur || 'Erreur.');
    }
  };

  const onglets: { id: Onglet; label: string; icone: React.ReactNode }[] = [
    { id: 'stats',        label: 'Statistiques',     icone: <BarChart3 size={15} /> },
    { id: 'cles',         label: 'Clés Enseignants', icone: <KeyRound size={15} /> },
    { id: 'salles',       label: 'Salles',            icone: <Building2 size={15} /> },
    { id: 'utilisateurs', label: 'Utilisateurs',      icone: <Users size={15} /> },
    { id: 'maintenance',  label: 'Maintenance',        icone: <AlertTriangle size={15} /> },
  ];

  const roleLabel = (role: string) => ({
    admin:      { label: 'Admin',      cls: 'bg-red-100 text-red-700' },
    enseignant: { label: 'Enseignant', cls: 'bg-blue-100 text-blue-700' },
    etudiant:   { label: 'Étudiant',   cls: 'bg-green-100 text-green-700' },
  }[role] || { label: role, cls: 'bg-gray-100 text-gray-600' });

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* En-tête */}
      <div className="bg-[#0D3B66] text-white">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <LayoutDashboard size={22} className="text-yellow-400" />
            Tableau de bord Administrateur
          </h1>
          <p className="text-blue-200 text-sm mt-0.5">
            Gestion centralisée — ESGIS SGS v2.0
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Message de retour */}
        {message && (
          <div className={`flex items-start gap-2 rounded-xl p-3 text-sm mb-4 ${
            message.type === 'succes'
              ? 'bg-green-50 border border-green-200 text-green-700'
              : 'bg-red-50 border border-red-200 text-red-700'
          }`}>
            {message.type === 'succes' ? <CheckCircle size={16} className="shrink-0 mt-0.5" /> : <XCircle size={16} className="shrink-0 mt-0.5" />}
            <span className="break-all">{message.texte}</span>
          </div>
        )}

        {/* Onglets */}
        <div className="flex gap-1 bg-white rounded-xl border border-gray-100 p-1 mb-6 overflow-x-auto">
          {onglets.map(o => (
            <button
              key={o.id}
              onClick={() => setOnglet(o.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                onglet === o.id
                  ? 'bg-[#0D3B66] text-white shadow-sm'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              {o.icone}
              {o.label}
            </button>
          ))}
        </div>

        {/* ── STATISTIQUES ── */}
        {onglet === 'stats' && (
          <div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
              <div className="bg-white rounded-xl border border-gray-100 p-5">
                <p className="text-xs text-gray-500 uppercase tracking-wide">Total salles</p>
                <p className="text-2xl font-bold text-[#0D3B66] mt-1">{salles.length}</p>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 p-5">
                <p className="text-xs text-gray-500 uppercase tracking-wide">Disponibles</p>
                <p className="text-2xl font-bold text-green-600 mt-1">
                  {salles.filter(s => s.statut === 'Disponible').length}
                </p>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 p-5">
                <p className="text-xs text-gray-500 uppercase tracking-wide">Indisponibles</p>
                <p className="text-2xl font-bold text-red-500 mt-1">
                  {salles.filter(s => s.statut === 'Indisponible').length}
                </p>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 p-5">
                <p className="text-xs text-gray-500 uppercase tracking-wide">Utilisateurs</p>
                <p className="text-2xl font-bold text-blue-600 mt-1">{utilisateurs.length}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {stats.map(s => (
                <div key={s.campus} className="bg-white rounded-xl border border-gray-100 p-5">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="bg-blue-50 rounded-lg p-2">
                      <MapPin size={18} className="text-[#0D3B66]" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800">{s.campus}</h3>
                      <p className="text-xs text-gray-500">Campus</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Total salles</span>
                      <span className="font-semibold">{s.totalSalles}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-green-600">Disponibles</span>
                      <span className="font-semibold text-green-600">{s.sallesDisponibles}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-red-500">Indisponibles</span>
                      <span className="font-semibold text-red-500">{s.sallesIndisponibles}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Cours à venir</span>
                      <span className="font-semibold text-[#0D3B66]">{s.reservationsActives}</span>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs text-gray-500 mb-1">
                        <span>Taux d'indisponibilité</span>
                        <span>{s.tauxOccupation}%</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            s.tauxOccupation > 50 ? 'bg-red-400' : s.tauxOccupation > 20 ? 'bg-yellow-400' : 'bg-green-400'
                          }`}
                          style={{ width: `${s.tauxOccupation}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── CLÉS ENSEIGNANTS ── */}
        {onglet === 'cles' && (
          <OngletClesEnseignants onMessage={afficherMessage} />
        )}

        {/* ── SALLES ── */}
        {onglet === 'salles' && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-base font-semibold text-gray-700">
                Catalogue des salles ({salles.length})
              </h2>
              <button onClick={actualiser} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700">
                <RefreshCw size={14} />
                Actualiser
              </button>
            </div>
            <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Salle</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Campus</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden sm:table-cell">Bâtiment</th>
                    <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Cap.</th>
                    <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Statut</th>
                    <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {salles.map(s => (
                    <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-800">{s.nom}</td>
                      <td className="px-4 py-3 text-gray-600">{s.campus}</td>
                      <td className="px-4 py-3 text-gray-600 hidden sm:table-cell">{s.batiment}</td>
                      <td className="px-4 py-3 text-center text-gray-600">{s.capacite}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                          s.statut === 'Disponible' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {s.statut === 'Disponible' ? <CheckCircle size={11} /> : <XCircle size={11} />}
                          {s.statut}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => toggleStatutSalle(s.id, s.statut)}
                          className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                            s.statut === 'Disponible'
                              ? 'bg-red-50 text-red-600 hover:bg-red-100'
                              : 'bg-green-50 text-green-600 hover:bg-green-100'
                          }`}
                        >
                          {s.statut === 'Disponible' ? 'Désactiver' : 'Réactiver'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── UTILISATEURS ── */}
        {onglet === 'utilisateurs' && (
          <div>
            <h2 className="text-base font-semibold text-gray-700 mb-4">
              Utilisateurs inscrits ({utilisateurs.length})
            </h2>
            <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Nom complet</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Matricule</th>
                    <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Rôle</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">Profil</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden lg:table-cell">Inscription</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {utilisateurs.map(u => {
                    const { label, cls } = roleLabel(u.role);
                    return (
                      <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-[#0D3B66] text-white text-xs flex items-center justify-center font-semibold shrink-0">
                              {u.prenom[0]}{u.nom[0]}
                            </div>
                            <span className="font-medium text-gray-800">{u.prenom} {u.nom}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono text-gray-600 text-xs">{u.matricule}</td>
                        <td className="px-4 py-3 text-center">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${cls}`}>{label}</span>
                        </td>
                        <td className="px-4 py-3 text-gray-500 text-xs hidden md:table-cell">
                          {u.role === 'etudiant' && u.pole ? (
                            <div className="flex items-center gap-1">
                              <GraduationCap size={12} className="text-gray-400" />
                              <span>{u.annee} · {u.pole}</span>
                            </div>
                          ) : u.role === 'enseignant' ? (
                            <span className="text-gray-400">Toutes filières</span>
                          ) : (
                            <span className="text-red-400 font-medium">Super admin</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-gray-400 text-xs hidden lg:table-cell">
                          {new Date(u.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── MAINTENANCE ── */}
        {onglet === 'maintenance' && (
          <div className="max-w-lg">
            <h2 className="text-base font-semibold text-gray-700 mb-4">
              Opérations de maintenance
            </h2>
            <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
              <div className="flex items-start gap-3">
                <div className="bg-red-50 rounded-lg p-2.5 shrink-0">
                  <Trash2 size={20} className="text-red-500" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-800">Purger l'historique</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Supprime définitivement toutes les réservations passées du localStorage.
                    Les cours actifs et futurs ne sont pas affectés.
                  </p>
                  <div className="mt-3">
                    <button
                      onClick={handlePurge}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        confirmPurge
                          ? 'bg-red-600 text-white animate-pulse'
                          : 'bg-red-50 text-red-600 hover:bg-red-100'
                      }`}
                    >
                      <Trash2 size={15} />
                      {confirmPurge ? 'Cliquer encore pour confirmer' : 'Lancer la purge'}
                    </button>
                  </div>
                </div>
              </div>
              <div className="border-t border-gray-100 pt-4 flex items-start gap-3">
                <div className="bg-yellow-50 rounded-lg p-2.5 shrink-0">
                  <AlertTriangle size={20} className="text-yellow-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">Information système</h3>
                  <div className="text-sm text-gray-500 mt-1 space-y-1">
                    <p>Stockage : <span className="font-mono text-gray-700">localStorage</span></p>
                    <p>Clés : <span className="font-mono text-gray-700 text-xs">sgs:utilisateurs, sgs:salles, sgs:reservations, sgs:cles-enseignants</span></p>
                    <p>Version : <span className="font-medium text-[#0D3B66]">SGS ESGIS v2.0</span></p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
