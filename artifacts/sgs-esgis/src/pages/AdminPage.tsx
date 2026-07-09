/**
 * Tableau de bord Administrateur SGS-ESGIS v2.0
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
  Users, Building2, Trash2,
  CheckCircle, XCircle, AlertTriangle, RefreshCw,
  BarChart3, MapPin, KeyRound, Plus,
  Copy, Check, Pencil, ShieldCheck, ShieldOff, Eye, EyeOff,
} from 'lucide-react';

type Onglet = 'stats' | 'cles' | 'salles' | 'utilisateurs' | 'maintenance';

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
      className={`p-2 rounded-lg transition-colors ${
        copie ? 'text-green-600 bg-green-50' : 'text-muted-foreground hover:text-foreground hover:bg-muted'
      }`}
    >
      {copie ? <Check size={14} /> : <Copy size={14} />}
    </button>
  );
}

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
      onMessage('succes', `Clé générée pour le matricule ${res.cle.matricule}`);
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
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-card rounded-3xl border border-card-border p-6 shadow-sm">
        <h3 className="text-base font-extrabold text-foreground mb-4 flex items-center gap-3">
          <div className="bg-primary/10 p-2 rounded-xl text-primary"><Plus size={20} /></div>
          Générer une paire Matricule / Clé
        </h3>

        <div className="flex flex-col sm:flex-row gap-4">
          <input
            type="text"
            className="flex-1 bg-background border-2 border-border rounded-xl px-4 py-3.5 text-sm font-medium transition-all focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary"
            placeholder="Note optionnelle (ex: M. KOFFI, Dept Info)"
            value={note}
            onChange={e => setNote(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleGenerer()}
          />
          <button
            onClick={handleGenerer}
            disabled={generant}
            className="flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white font-bold px-8 py-3.5 rounded-xl text-sm transition-all shadow-lg shadow-primary/20 disabled:opacity-60 whitespace-nowrap"
          >
            <KeyRound size={18} />
            {generant ? 'Génération...' : 'Générer la clé'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card rounded-3xl border border-card-border p-6 text-center shadow-sm">
          <p className="text-4xl font-black text-foreground mb-1">{cles.length}</p>
          <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Total généré</p>
        </div>
        <div className="bg-card rounded-3xl border-2 border-green-100 p-6 text-center shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10"><ShieldCheck size={64} className="text-green-500"/></div>
          <p className="text-4xl font-black text-green-600 mb-1 relative z-10">{nbDispo}</p>
          <p className="text-sm font-bold text-green-700 uppercase tracking-widest relative z-10">Disponibles</p>
        </div>
        <div className="bg-card rounded-3xl border-2 border-primary/10 p-6 text-center shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5"><ShieldOff size={64} className="text-primary"/></div>
          <p className="text-4xl font-black text-primary mb-1 relative z-10">{nbUtilise}</p>
          <p className="text-sm font-bold text-primary/70 uppercase tracking-widest relative z-10">Utilisées</p>
        </div>
      </div>

      <div className="bg-card rounded-3xl border border-card-border overflow-hidden shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-5 border-b border-border gap-4">
          <div className="flex gap-2 bg-background p-1 rounded-2xl border border-border">
            {(['toutes', 'disponibles', 'utilisees'] as const).map(f => (
              <button
                key={f}
                onClick={() => setFiltre(f)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all capitalize flex items-center gap-2 ${
                  filtre === f ? 'bg-white text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground hover:bg-white/50'
                }`}
              >
                {f === 'toutes' ? 'Toutes' : f === 'disponibles' ? 'Disponibles' : 'Utilisées'}
                <span className={`px-2 py-0.5 rounded-lg text-[10px] ${
                  filtre === f ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                }`}>
                  {f === 'toutes' ? cles.length : f === 'disponibles' ? nbDispo : nbUtilise}
                </span>
              </button>
            ))}
          </div>
          <button onClick={actualiser} className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 font-bold text-sm bg-background px-4 py-2 rounded-xl border border-border">
            <RefreshCw size={16} /> Actualiser
          </button>
        </div>

        {clesFiltrees.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <KeyRound size={48} className="mx-auto mb-4 opacity-20" />
            <p className="text-lg font-bold text-foreground">Aucune clé</p>
            <p className="text-sm font-medium">Générez une nouvelle clé pour commencer.</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {clesFiltrees.map(c => {
              const cleVisible = afficherCles[c.id];
              const enEdition = editMode[c.id];
              return (
                <div key={c.id} className={`p-5 hover:bg-muted/30 transition-colors ${c.utilisee ? 'opacity-75 bg-muted/20' : ''}`}>
                  <div className="flex flex-col sm:flex-row sm:items-start gap-5">
                    <div className={`shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm ${c.utilisee ? 'bg-primary/10 text-primary' : 'bg-green-100 text-green-600'}`}>
                      {c.utilisee ? <ShieldOff size={24} /> : <ShieldCheck size={24} />}
                    </div>

                    <div className="flex-1 min-w-0 space-y-3">
                      <div className="flex items-center gap-3 flex-wrap">
                        <div className="flex items-center gap-2 bg-white border-2 border-border rounded-xl pl-3 pr-1 py-1 shadow-sm">
                          <span className="font-mono text-sm font-black text-foreground">{c.matricule}</span>
                          <BoutonCopier texte={c.matricule} />
                        </div>

                        <div className="flex items-center gap-2 bg-accent/20 border-2 border-accent/40 rounded-xl pl-3 pr-1 py-1 shadow-sm">
                          <span className={`font-mono text-sm font-black text-[#B45309] transition-all ${!cleVisible ? 'blur-md select-none opacity-50' : ''}`}>
                            {c.cleSecrete}
                          </span>
                          <button
                            onClick={() => setAfficherCles(p => ({ ...p, [c.id]: !cleVisible }))}
                            className="text-[#B45309]/60 hover:text-[#B45309] p-2 rounded-lg hover:bg-white/50 transition-colors ml-2"
                            title={cleVisible ? 'Masquer' : 'Révéler'}
                          >
                            {cleVisible ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                          {cleVisible && <BoutonCopier texte={c.cleSecrete} />}
                        </div>

                        <span className={`text-xs font-bold px-3 py-1.5 rounded-lg tracking-wide ${
                          c.utilisee ? 'bg-primary/10 text-primary' : 'bg-green-100 text-green-700'
                        }`}>
                          {c.utilisee ? 'UTILISÉE' : 'DISPONIBLE'}
                        </span>
                      </div>

                      <div className="bg-background rounded-xl p-3 border border-border inline-flex w-full sm:w-auto min-w-[250px]">
                        {enEdition ? (
                          <div className="flex items-center gap-2 w-full">
                            <input
                              type="text"
                              className="flex-1 text-sm bg-white border border-border rounded-lg px-3 py-1.5 font-medium focus:outline-none focus:border-primary"
                              value={noteEnEdition[c.id] ?? c.note ?? ''}
                              onChange={e => setNoteEnEdition(p => ({ ...p, [c.id]: e.target.value }))}
                              placeholder="Ajouter une note..."
                              autoFocus
                            />
                            <button
                              onClick={() => handleSauvegarderNote(c.id)}
                              className="text-xs bg-foreground text-background px-3 py-2 rounded-lg font-bold hover:bg-foreground/90 transition-colors"
                            >
                              OK
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between w-full gap-4">
                            <span className={`text-sm font-medium ${c.note ? 'text-foreground' : 'text-muted-foreground italic'}`}>
                              {c.note || 'Aucune note ajoutée'}
                            </span>
                            <button
                              onClick={() => {
                                setNoteEnEdition(p => ({ ...p, [c.id]: c.note || '' }));
                                setEditMode(p => ({ ...p, [c.id]: true }));
                              }}
                              className="text-muted-foreground hover:text-primary transition-colors p-1 bg-white rounded-md shadow-sm border border-border"
                              title="Modifier la note"
                            >
                              <Pencil size={14} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {!c.utilisee && (
                      <div className="sm:self-center">
                         <ConfirmDelete onConfirm={() => handleSupprimer(c.id)} />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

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
      className={`shrink-0 px-4 py-3 sm:p-3 rounded-xl text-sm sm:text-xs font-bold transition-all flex items-center justify-center gap-2 ${
        etape === 'confirm'
          ? 'bg-red-500 text-white shadow-lg shadow-red-500/30 animate-pulse w-full sm:w-auto'
          : 'bg-white border border-border text-muted-foreground hover:text-red-500 hover:border-red-200 w-full sm:w-auto'
      }`}
    >
      <Trash2 size={16} />
      <span className="sm:hidden">{etape === 'confirm' ? 'Confirmer' : 'Supprimer'}</span>
    </button>
  );
}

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
    { id: 'stats',        label: 'Statistiques',     icone: <BarChart3 size={18} /> },
    { id: 'cles',         label: 'Clés',             icone: <KeyRound size={18} /> },
    { id: 'salles',       label: 'Salles',           icone: <Building2 size={18} /> },
    { id: 'utilisateurs', label: 'Utilisateurs',     icone: <Users size={18} /> },
    { id: 'maintenance',  label: 'Maintenance',      icone: <AlertTriangle size={18} /> },
  ];

  const roleLabel = (role: string) => ({
    admin:      { label: 'Admin',      cls: 'bg-primary/10 text-primary' },
    enseignant: { label: 'Enseignant', cls: 'bg-blue-100 text-blue-700' },
    etudiant:   { label: 'Étudiant',   cls: 'bg-green-100 text-green-700' },
  }[role] || { label: role, cls: 'bg-muted text-muted-foreground' });

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-foreground tracking-tight">Administration</h1>
          <p className="text-muted-foreground font-medium mt-2 text-base">
            Gestion centralisée de la plateforme.
          </p>
        </div>
      </div>

      {message && (
        <div className={`flex items-start gap-3 rounded-2xl p-4 text-sm animate-in fade-in slide-in-from-top-4 shadow-sm border ${
          message.type === 'succes'
            ? 'bg-green-50 border-green-200 text-green-800'
            : 'bg-red-50 border-red-200 text-red-800'
        }`}>
          {message.type === 'succes' ? <CheckCircle size={20} className="shrink-0 mt-0.5 text-green-500" /> : <XCircle size={20} className="shrink-0 mt-0.5 text-red-500" />}
          <span className="font-bold break-all">{message.texte}</span>
        </div>
      )}

      <div className="flex gap-2 bg-card rounded-2xl border border-card-border p-2 overflow-x-auto hide-scrollbar shadow-sm">
        {onglets.map(o => (
          <button
            key={o.id}
            onClick={() => setOnglet(o.id)}
            className={`flex items-center gap-2.5 px-5 py-3 rounded-xl text-sm font-bold whitespace-nowrap transition-all flex-1 md:flex-none justify-center ${
              onglet === o.id
                ? 'bg-primary text-white shadow-lg shadow-primary/20'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted'
            }`}
          >
            {o.icone}
            {o.label}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {/* STATS */}
        {onglet === 'stats' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-card rounded-3xl border border-card-border p-6 shadow-sm flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Building2 size={28} />
                </div>
                <div>
                  <p className="text-3xl font-black text-foreground">{salles.length}</p>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">Salles</p>
                </div>
              </div>
              <div className="bg-card rounded-3xl border border-card-border p-6 shadow-sm flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-green-100 text-green-600 flex items-center justify-center shrink-0">
                  <CheckCircle size={28} />
                </div>
                <div>
                  <p className="text-3xl font-black text-foreground">{salles.filter(s => s.statut === 'Disponible').length}</p>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">Actives</p>
                </div>
              </div>
              <div className="bg-card rounded-3xl border border-card-border p-6 shadow-sm flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-red-100 text-red-500 flex items-center justify-center shrink-0">
                  <XCircle size={28} />
                </div>
                <div>
                  <p className="text-3xl font-black text-foreground">{salles.filter(s => s.statut === 'Indisponible').length}</p>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">Inactives</p>
                </div>
              </div>
              <div className="bg-card rounded-3xl border border-card-border p-6 shadow-sm flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                  <Users size={28} />
                </div>
                <div>
                  <p className="text-3xl font-black text-foreground">{utilisateurs.length}</p>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">Membres</p>
                </div>
              </div>
            </div>

            <h3 className="text-xl font-extrabold text-foreground mt-8 mb-4">Vue par Campus</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {stats.map(s => (
                <div key={s.campus} className="bg-card rounded-3xl border border-card-border p-6 shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-primary opacity-80" />
                  <div className="flex items-center gap-3 mb-6">
                    <div className="bg-muted rounded-xl p-2.5">
                      <MapPin size={24} className="text-primary" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-foreground text-lg">{s.campus}</h3>
                      <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Campus</p>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex justify-between items-center text-sm font-semibold">
                      <span className="text-muted-foreground">Total salles</span>
                      <span className="bg-background px-2.5 py-1 rounded-lg border border-border">{s.totalSalles}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm font-semibold">
                      <span className="text-muted-foreground">Disponibles</span>
                      <span className="text-green-600 bg-green-50 px-2.5 py-1 rounded-lg">{s.sallesDisponibles}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm font-semibold">
                      <span className="text-muted-foreground">Indisponibles</span>
                      <span className="text-red-500 bg-red-50 px-2.5 py-1 rounded-lg">{s.sallesIndisponibles}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm font-semibold">
                      <span className="text-muted-foreground">Cours à venir</span>
                      <span className="text-primary bg-primary/10 px-2.5 py-1 rounded-lg">{s.reservationsActives}</span>
                    </div>
                    
                    <div className="pt-4 border-t border-border">
                      <div className="flex justify-between text-xs font-bold text-foreground uppercase tracking-widest mb-2">
                        <span>Taux d'indisponibilité</span>
                        <span>{s.tauxOccupation}%</span>
                      </div>
                      <div className="h-3 bg-muted rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-1000 ${
                            s.tauxOccupation > 50 ? 'bg-red-500' : s.tauxOccupation > 20 ? 'bg-accent' : 'bg-green-500'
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

        {/* CLES */}
        {onglet === 'cles' && <OngletClesEnseignants onMessage={afficherMessage} />}

        {/* SALLES */}
        {onglet === 'salles' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-card rounded-3xl border border-card-border overflow-hidden shadow-sm">
              <div className="flex justify-between items-center p-6 border-b border-border bg-background/50">
                <h2 className="text-lg font-extrabold text-foreground flex items-center gap-2">
                  <Building2 size={24} className="text-primary" />
                  État des salles
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-muted/50 border-b border-border text-left">
                      <th className="px-6 py-4 font-bold text-muted-foreground uppercase tracking-widest text-xs">Salle</th>
                      <th className="px-6 py-4 font-bold text-muted-foreground uppercase tracking-widest text-xs">Campus</th>
                      <th className="px-6 py-4 font-bold text-muted-foreground uppercase tracking-widest text-xs hidden sm:table-cell">Bâtiment</th>
                      <th className="px-6 py-4 font-bold text-muted-foreground uppercase tracking-widest text-xs text-center">Capacité</th>
                      <th className="px-6 py-4 font-bold text-muted-foreground uppercase tracking-widest text-xs text-center">Statut</th>
                      <th className="px-6 py-4 font-bold text-muted-foreground uppercase tracking-widest text-xs text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {salles.map(s => (
                      <tr key={s.id} className="hover:bg-muted/30 transition-colors font-medium">
                        <td className="px-6 py-4 text-foreground font-bold text-base">{s.nom}</td>
                        <td className="px-6 py-4 text-muted-foreground">{s.campus}</td>
                        <td className="px-6 py-4 text-muted-foreground hidden sm:table-cell">{s.batiment}</td>
                        <td className="px-6 py-4 text-center">
                          <span className="bg-background border border-border px-3 py-1.5 rounded-lg">{s.capacite}</span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold tracking-wide ${
                            s.statut === 'Disponible' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                          }`}>
                            {s.statut === 'Disponible' ? <CheckCircle size={14} /> : <XCircle size={14} />}
                            {s.statut}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => toggleStatutSalle(s.id, s.statut)}
                            className={`text-xs px-4 py-2 rounded-xl font-bold transition-all shadow-sm ${
                              s.statut === 'Disponible'
                                ? 'bg-white border border-border text-red-600 hover:bg-red-50 hover:border-red-200'
                                : 'bg-white border border-border text-green-600 hover:bg-green-50 hover:border-green-200'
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
          </div>
        )}

        {/* UTILISATEURS */}
        {onglet === 'utilisateurs' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-card rounded-3xl border border-card-border overflow-hidden shadow-sm">
              <div className="flex justify-between items-center p-6 border-b border-border bg-background/50">
                <h2 className="text-lg font-extrabold text-foreground flex items-center gap-2">
                  <Users size={24} className="text-primary" />
                  Membres de la plateforme
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-muted/50 border-b border-border text-left">
                      <th className="px-6 py-4 font-bold text-muted-foreground uppercase tracking-widest text-xs">Utilisateur</th>
                      <th className="px-6 py-4 font-bold text-muted-foreground uppercase tracking-widest text-xs">Matricule</th>
                      <th className="px-6 py-4 font-bold text-muted-foreground uppercase tracking-widest text-xs">Rôle</th>
                      <th className="px-6 py-4 font-bold text-muted-foreground uppercase tracking-widest text-xs hidden md:table-cell">Profil</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {utilisateurs.map(u => {
                      const { label, cls } = roleLabel(u.role);
                      return (
                        <tr key={u.id} className="hover:bg-muted/30 transition-colors font-medium">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-bold text-foreground shadow-inner border border-border">
                                {u.prenom[0]}{u.nom[0]}
                              </div>
                              <span className="font-bold text-foreground text-base">{u.prenom} {u.nom}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 font-mono text-muted-foreground font-bold">{u.matricule}</td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex px-3 py-1.5 rounded-lg text-xs font-bold tracking-wide uppercase ${cls}`}>
                              {label}
                            </span>
                          </td>
                          <td className="px-6 py-4 hidden md:table-cell">
                            {u.role === 'etudiant' ? (
                              <div className="text-xs space-y-1">
                                <div className="font-bold text-foreground">{u.pole}</div>
                                <div className="text-muted-foreground">{u.filiere.split(',')[0]} · {u.annee}</div>
                              </div>
                            ) : (
                              <span className="text-xs text-muted-foreground italic">Administration</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* MAINTENANCE */}
        {onglet === 'maintenance' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-2xl mx-auto">
            <div className="bg-card rounded-3xl border-2 border-red-100 p-8 text-center shadow-lg shadow-red-500/5">
              <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertTriangle size={40} className="text-red-500" />
              </div>
              <h2 className="text-2xl font-extrabold text-foreground mb-3">Purger l'historique</h2>
              <p className="text-muted-foreground font-medium text-base mb-8 max-w-md mx-auto">
                Attention : Cette action va supprimer définitivement toutes les réservations passées. Les cours futurs ne seront pas affectés.
              </p>
              
              <button
                onClick={handlePurge}
                className={`w-full py-4 rounded-2xl font-bold text-lg transition-all shadow-xl ${
                  confirmPurge
                    ? 'bg-red-500 text-white shadow-red-500/30 scale-[1.02]'
                    : 'bg-white border-2 border-red-200 text-red-600 hover:bg-red-50'
                }`}
              >
                {confirmPurge ? 'Confirmer la suppression définitive' : 'Purger maintenant'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
