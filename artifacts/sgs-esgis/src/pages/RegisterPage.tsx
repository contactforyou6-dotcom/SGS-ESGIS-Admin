/**
 * Page d'inscription SGS-ESGIS v2.0
 * - Onglet Étudiant  : cascade Pôle → Filière → Spécialité → Année
 * - Onglet Enseignant : matricule pré-assigné par admin + clé secrète nominative
 * L'inscription Admin est strictement interdite via ce formulaire.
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
  GraduationCap, Users, KeyRound, Info,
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

  const inputCls = "w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent";
  const labelCls = "block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1";

  if (succes) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-4">
        <div className="text-center">
          <CheckCircle size={56} className="text-green-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-800">Inscription réussie !</h2>
          <p className="text-gray-500 text-sm mt-2">Redirection vers la connexion...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-[#0D3B66] rounded-2xl shadow-lg mb-4">
            <BookOpen size={32} className="text-yellow-400" />
          </div>
          <h1 className="text-2xl font-bold text-[#0D3B66]">Créer un compte</h1>
          <p className="text-gray-400 text-sm mt-1">Université ESGIS — SGS v2.0</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
          {/* Onglets */}
          <div className="flex border-b border-gray-100">
            <button
              onClick={() => changerOnglet('etudiant')}
              className={`flex-1 flex items-center justify-center gap-2 py-4 text-sm font-semibold rounded-tl-2xl transition-colors ${
                onglet === 'etudiant'
                  ? 'text-[#0D3B66] border-b-2 border-[#0D3B66] bg-blue-50/50'
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <GraduationCap size={17} />
              Étudiant
            </button>
            <button
              onClick={() => changerOnglet('enseignant')}
              className={`flex-1 flex items-center justify-center gap-2 py-4 text-sm font-semibold rounded-tr-2xl transition-colors ${
                onglet === 'enseignant'
                  ? 'text-[#0D3B66] border-b-2 border-[#0D3B66] bg-blue-50/50'
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <Users size={17} />
              Enseignant
            </button>
          </div>

          <form onSubmit={soumettre} className="p-6 space-y-4">
            {erreur && (
              <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{erreur}</span>
              </div>
            )}

            {/* Prénom + Nom */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Prénom *</label>
                <input type="text" className={inputCls} placeholder="Kofi"
                  value={prenom} onChange={e => setPrenom(e.target.value)} required />
              </div>
              <div>
                <label className={labelCls}>Nom *</label>
                <input type="text" className={inputCls} placeholder="MENSAH"
                  value={nom} onChange={e => setNom(e.target.value)} required />
              </div>
            </div>

            {/* Mot de passe */}
            <div>
              <label className={labelCls}>Mot de passe * (min. 6 caractères)</label>
              <div className="relative">
                <input
                  type={afficherMDP ? 'text' : 'password'}
                  className={`${inputCls} pr-10`}
                  placeholder="Choisissez un mot de passe sécurisé"
                  value={motDePasse}
                  onChange={e => setMDP(e.target.value)}
                  minLength={6}
                  required
                />
                <button type="button" onClick={() => setVMDP(!afficherMDP)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {afficherMDP ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* ────────── ÉTUDIANT ────────── */}
            {onglet === 'etudiant' && (
              <>
                <div>
                  <label className={labelCls}>Numéro de matricule *</label>
                  <input type="text" className={inputCls}
                    placeholder="Ex : M23-INF-048"
                    value={matriculeEtu} onChange={e => setMatriculeEtu(e.target.value)} required />
                </div>

                <div className="border-t border-gray-100 pt-3">
                  <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-3">
                    Profil académique (obligatoire)
                  </p>
                  <div className="space-y-3">
                    <div>
                      <label className={labelCls}>Pôle / Campus *</label>
                      <select className={inputCls} value={pole} required
                        onChange={e => { setPole(e.target.value as Pole); setFiliere(''); setSpec(''); setAnnee(''); }}>
                        <option value="">— Sélectionner votre campus —</option>
                        {POLES.map(p => <option key={p} value={p}>{p}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Filière *</label>
                      <select className={inputCls} value={filiere} required disabled={!pole}
                        onChange={e => { setFiliere(e.target.value as Filiere); setSpec(''); setAnnee(''); }}>
                        <option value="">— Sélectionner votre filière —</option>
                        {FILIERES.map(f => <option key={f} value={f}>{f}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Spécialité *</label>
                      <select className={inputCls} value={specialite} required disabled={!filiere}
                        onChange={e => { setSpec(e.target.value); setAnnee(''); }}>
                        <option value="">— Sélectionner votre spécialité —</option>
                        {specialitesDispo.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Année d'études *</label>
                      <select className={inputCls} value={annee} required disabled={!specialite}
                        onChange={e => setAnnee(e.target.value as Annee)}>
                        <option value="">— Sélectionner votre année —</option>
                        {ANNEES.map(a => <option key={a} value={a}>{a}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* ────────── ENSEIGNANT ────────── */}
            {onglet === 'enseignant' && (
              <div className="space-y-4">
                {/* Encart informatif */}
                <div className="bg-blue-50 border border-blue-100 rounded-xl p-3.5 flex gap-2.5">
                  <Info size={16} className="text-blue-500 shrink-0 mt-0.5" />
                  <div className="text-xs text-blue-700 space-y-1">
                    <p className="font-semibold">Identifiants fournis par l'administration</p>
                    <p>
                      Pour s'inscrire comme enseignant, vous devez disposer d'un <strong>matricule</strong> et
                      d'une <strong>clé secrète</strong> personnelle, générés spécifiquement pour vous
                      par l'administrateur du système via le tableau de bord d'administration.
                    </p>
                    <p>Contactez le service de scolarité de l'ESGIS si vous ne les avez pas encore reçus.</p>
                  </div>
                </div>

                {/* Matricule pré-assigné */}
                <div>
                  <label className={labelCls}>
                    <span className="flex items-center gap-1.5">
                      Matricule enseignant *
                      <span className="text-blue-500 font-normal normal-case tracking-normal">
                        (fourni par l'admin)
                      </span>
                    </span>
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

                {/* Clé secrète nominative */}
                <div>
                  <label className={labelCls}>
                    <span className="flex items-center gap-1.5">
                      <KeyRound size={13} className="text-yellow-500" />
                      Clé secrète administrative *
                      <span className="text-blue-500 font-normal normal-case tracking-normal">
                        (liée à votre matricule)
                      </span>
                    </span>
                  </label>
                  <div className="relative">
                    <input
                      type={afficherCle ? 'text' : 'password'}
                      className={`${inputCls} pr-10 font-mono`}
                      placeholder="Ex : CLE-A3F2-K9P1-X7M4"
                      value={cleSecrete}
                      onChange={e => setCle(e.target.value)}
                      required
                    />
                    <button type="button" onClick={() => setVCle(!afficherCle)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {afficherCle ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    Cette clé est unique et à usage unique — elle sera verrouillée après votre inscription.
                  </p>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={chargement}
              className="w-full bg-[#0D3B66] hover:bg-blue-800 text-white font-semibold py-2.5 rounded-lg text-sm transition-colors disabled:opacity-50 mt-1"
            >
              {chargement ? 'Inscription...' : 'Créer mon compte'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 px-6 pb-6">
            Déjà inscrit ?{' '}
            <Link href="/login" className="text-[#0D3B66] font-semibold hover:underline">
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
