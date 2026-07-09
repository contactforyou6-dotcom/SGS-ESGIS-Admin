/**
 * Page d'inscription SGS-ESGIS v2.0
 */

import { useState } from 'react';
import { useLocation, Link } from 'wouter';
import {
  POLES, FILIERES, SPECIALITES_PAR_FILIERE, ANNEES,
  Pole, Filiere, Annee,
  inscrireEtudiant, inscrireEnseignant,
} from '@/store/sgs-store';
import {
  BookOpen, AlertCircle, CheckCircle, Eye, EyeOff,
  GraduationCap, Users, KeyRound, Info, CalendarRange
} from 'lucide-react';

export function RegisterPage() {
  const [, navigate] = useLocation();
  const [onglet, setOnglet] = useState<'etudiant' | 'enseignant'>('etudiant');

  // ── Champs communs ──
  const [nom, setNom]           = useState('');
  const [prenom, setPrenom]     = useState('');
  const [motDePasse, setMDP]    = useState('');
  const [afficherMDP, setVMDP]  = useState(false);

  // ── Étudiant ──
  const [matriculeEtu, setMatriculeEtu] = useState('');
  const [pole, setPole]         = useState<Pole | ''>('');
  const [filiere, setFiliere]   = useState<Filiere | ''>('');
  const [specialite, setSpec]   = useState('');
  const [annee, setAnnee]       = useState<Annee | ''>('');

  // ── Enseignant ──
  const [matriculeEns, setMatriculeEns]   = useState('');
  const [cleSecrete, setCle]              = useState('');
  const [afficherCle, setVCle]            = useState(false);

  const [erreur, setErreur]   = useState('');
  const [succes, setSucces]   = useState(false);
  const [chargement, setCh]   = useState(false);

  const specialitesDispo = filiere ? SPECIALITES_PAR_FILIERE[filiere as Filiere] : [];

  const reinitialiser = () => {
    setNom(''); setPrenom(''); setMDP('');
    setMatriculeEtu(''); setPole(''); setFiliere(''); setSpec(''); setAnnee('');
    setMatriculeEns(''); setCle(''); setErreur('');
  };

  const changerOnglet = (o: 'etudiant' | 'enseignant') => {
    setOnglet(o);
    reinitialiser();
  };

  const soumettre = (e: React.FormEvent) => {
    e.preventDefault();
    setCh(true);
    setErreur('');

    let res;
    if (onglet === 'etudiant') {
      res = inscrireEtudiant({
        nom, prenom, matricule: matriculeEtu, motDePasse,
        pole: pole as Pole, filiere: filiere as Filiere, specialite, annee: annee as Annee,
      });
    } else {
      res = inscrireEnseignant({
        nom, prenom, matricule: matriculeEns, motDePasse, cleSecrete,
      });
    }

    setCh(false);
    if (res.succes) {
      setSucces(true);
      setTimeout(() => navigate('/login'), 2500);
    } else {
      setErreur(res.erreur || 'Erreur lors de l\'inscription.');
    }
  };

  const inputCls = "w-full bg-background border-2 border-border/60 rounded-xl px-4 py-3 text-sm font-semibold transition-all focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary placeholder:text-muted-foreground placeholder:font-medium";
  const labelCls = "block text-xs font-bold text-foreground mb-1.5";

  if (succes) {
    return (
      <div className="min-h-[100dvh] bg-background flex flex-col md:flex-row">
        <div className="flex-1 flex items-center justify-center p-6 bg-white">
          <div className="text-center animate-in fade-in zoom-in duration-500">
            <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle size={48} className="text-green-500" />
            </div>
            <h2 className="text-3xl font-extrabold text-foreground tracking-tight">Inscription réussie !</h2>
            <p className="text-muted-foreground font-medium mt-3 text-lg">Redirection vers la connexion...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col md:flex-row-reverse">
      {/* Visual side */}
      <div className="hidden md:flex flex-1 relative bg-gradient-to-br from-primary via-[#63339F] to-secondary p-12 overflow-hidden items-center justify-center">
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-20 pointer-events-none">
          <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-accent blur-[120px]"></div>
          <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-[#3B1E6B] blur-[120px]"></div>
        </div>
        
        <div className="relative z-10 text-white max-w-lg">
          <div className="bg-white/10 backdrop-blur-md p-4 rounded-3xl inline-block mb-8 border border-white/20 shadow-xl">
            <CalendarRange size={48} className="text-accent" />
          </div>
          <h1 className="text-5xl font-extrabold mb-6 leading-tight tracking-tight">
            Rejoignez la <br/>
            <span className="text-accent">communauté.</span>
          </h1>
          <p className="text-xl text-white/80 leading-relaxed font-medium">
            Accédez à votre emploi du temps personnalisé, soyez notifié des changements et gérez vos réservations en toute simplicité.
          </p>
        </div>
      </div>

      {/* Form side */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 sm:p-12 bg-white relative overflow-y-auto">
        <div className="w-full max-w-lg py-8">
          <div className="md:hidden text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-3xl shadow-xl shadow-primary/20 mb-4">
              <BookOpen size={32} className="text-accent" />
            </div>
            <h1 className="text-2xl font-extrabold text-foreground tracking-tight">SGS ESGIS</h1>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-extrabold text-foreground mb-2 tracking-tight">Créer un compte</h2>
            <p className="text-muted-foreground font-medium text-base">Remplissez les informations ci-dessous.</p>
          </div>

          <div className="bg-background rounded-3xl border-2 border-border/50 p-2 mb-8 flex gap-2">
            <button
              type="button"
              onClick={() => changerOnglet('etudiant')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-bold transition-all ${
                onglet === 'etudiant'
                  ? 'bg-white text-primary shadow-sm border border-border/50'
                  : 'text-muted-foreground hover:text-foreground hover:bg-white/50'
              }`}
            >
              <GraduationCap size={18} />
              Étudiant
            </button>
            <button
              type="button"
              onClick={() => changerOnglet('enseignant')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-bold transition-all ${
                onglet === 'enseignant'
                  ? 'bg-white text-primary shadow-sm border border-border/50'
                  : 'text-muted-foreground hover:text-foreground hover:bg-white/50'
              }`}
            >
              <Users size={18} />
              Enseignant
            </button>
          </div>

          <form onSubmit={soumettre} className="space-y-5">
            {erreur && (
              <div className="flex items-start gap-3 bg-red-50 border border-red-100 text-red-700 rounded-2xl p-4 text-sm animate-in fade-in slide-in-from-top-2">
                <AlertCircle size={20} className="shrink-0 text-red-500 mt-0.5" />
                <span className="font-semibold">{erreur}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className={labelCls}>Prénom *</label>
                <input type="text" className={inputCls} placeholder="Kofi"
                  value={prenom} onChange={e => setPrenom(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <label className={labelCls}>Nom *</label>
                <input type="text" className={inputCls} placeholder="MENSAH"
                  value={nom} onChange={e => setNom(e.target.value)} required />
              </div>
            </div>

            <div className="space-y-2">
              <label className={labelCls}>Mot de passe * (min. 6 caractères)</label>
              <div className="relative">
                <input
                  type={afficherMDP ? 'text' : 'password'}
                  className={`${inputCls} pr-12`}
                  placeholder="Choisissez un mot de passe sécurisé"
                  value={motDePasse}
                  onChange={e => setMDP(e.target.value)}
                  minLength={6}
                  required
                />
                <button type="button" onClick={() => setVMDP(!afficherMDP)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1">
                  {afficherMDP ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* ────────── ÉTUDIANT ────────── */}
            {onglet === 'etudiant' && (
              <div className="space-y-5 pt-2">
                <div className="space-y-2">
                  <label className={labelCls}>Numéro de matricule *</label>
                  <input type="text" className={inputCls}
                    placeholder="Ex : M23-INF-048"
                    value={matriculeEtu} onChange={e => setMatriculeEtu(e.target.value)} required />
                </div>

                <div className="bg-background rounded-2xl border border-border p-5 space-y-4">
                  <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                    <GraduationCap size={18} className="text-primary" />
                    Profil académique
                  </h3>
                  
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className={labelCls}>Pôle / Campus *</label>
                      <select className={inputCls} value={pole} required
                        onChange={e => { setPole(e.target.value as Pole); setFiliere(''); setSpec(''); setAnnee(''); }}>
                        <option value="">— Sélectionner votre campus —</option>
                        {POLES.map(p => <option key={p} value={p}>{p}</option>)}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className={labelCls}>Filière *</label>
                      <select className={inputCls} value={filiere} required disabled={!pole}
                        onChange={e => { setFiliere(e.target.value as Filiere); setSpec(''); setAnnee(''); }}>
                        <option value="">— Sélectionner votre filière —</option>
                        {FILIERES.map(f => <option key={f} value={f}>{f}</option>)}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className={labelCls}>Spécialité *</label>
                      <select className={inputCls} value={specialite} required disabled={!filiere}
                        onChange={e => { setSpec(e.target.value); setAnnee(''); }}>
                        <option value="">— Sélectionner votre spécialité —</option>
                        {specialitesDispo.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className={labelCls}>Année d'études *</label>
                      <select className={inputCls} value={annee} required disabled={!specialite}
                        onChange={e => setAnnee(e.target.value as Annee)}>
                        <option value="">— Sélectionner votre année —</option>
                        {ANNEES.map(a => <option key={a} value={a}>{a}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ────────── ENSEIGNANT ────────── */}
            {onglet === 'enseignant' && (
              <div className="space-y-5 pt-2">
                <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 flex gap-3">
                  <Info size={20} className="text-blue-500 shrink-0 mt-0.5" />
                  <div className="text-sm text-blue-800 space-y-1">
                    <p className="font-bold">Identifiants fournis par l'administration</p>
                    <p className="font-medium opacity-90 leading-relaxed">
                      Vous devez disposer d'un matricule et d'une clé secrète personnelle générés par l'administration.
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className={labelCls}>
                    Matricule enseignant *
                  </label>
                  <input
                    type="text"
                    className={`${inputCls} font-mono`}
                    placeholder="Ex : ENS-2026-001"
                    value={matriculeEns}
                    onChange={e => setMatriculeEns(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className={labelCls}>
                    Clé secrète administrative *
                  </label>
                  <div className="relative">
                    <input
                      type={afficherCle ? 'text' : 'password'}
                      className={`${inputCls} pr-12 font-mono`}
                      placeholder="Ex : CLE-A3F2-K9P1-X7M4"
                      value={cleSecrete}
                      onChange={e => setCle(e.target.value)}
                      required
                    />
                    <button type="button" onClick={() => setVCle(!afficherCle)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1">
                      {afficherCle ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={chargement}
              className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-4 rounded-2xl text-base transition-all shadow-xl shadow-primary/25 disabled:opacity-50 mt-8 hover:scale-[1.01] active:scale-[0.99]"
            >
              {chargement ? 'Inscription...' : 'Créer mon compte'}
            </button>
          </form>

          <p className="text-center text-sm font-semibold text-muted-foreground mt-8">
            Déjà inscrit ?{' '}
            <Link href="/login" className="text-primary font-bold hover:underline decoration-2 underline-offset-4">
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
