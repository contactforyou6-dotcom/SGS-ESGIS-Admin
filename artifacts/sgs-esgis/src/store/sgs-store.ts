/**
 * SGS-ESGIS v2.0 — Store centralisé
 * Gestion de la persistance via localStorage pour les entités :
 *   - Utilisateurs   (clé : sgs:utilisateurs)
 *   - Salles         (clé : sgs:salles)
 *   - Réservations   (clé : sgs:reservations)
 *
 * Toutes les règles métier et les contrôles de sécurité
 * sont appliqués ici, indépendamment de l'interface graphique.
 */

// ─────────────────────────────────────────────────────────────────────────────
// TYPES & CONSTANTES
// ─────────────────────────────────────────────────────────────────────────────

export type Role = 'admin' | 'enseignant' | 'etudiant';
export type StatutSalle = 'Disponible' | 'Indisponible';

/** Pôles (campus géographiques) */
export const POLES = ['Adidogomé', 'Avédji', 'Kodjoviacopé'] as const;
export type Pole = typeof POLES[number];

/** Filières */
export const FILIERES = [
  'Informatique et numérique',
  'Gestion, commerce et Management',
  'Communication et sciences humaines',
] as const;
export type Filiere = typeof FILIERES[number];

/** Spécialités par filière */
export const SPECIALITES_PAR_FILIERE: Record<Filiere, string[]> = {
  'Informatique et numérique': [
    'Sécurité Informatique et Réseaux',
    'Génie Logiciel / Développement d\'Applications',
    'Systèmes d\'Information et Data',
  ],
  'Gestion, commerce et Management': [
    'Marketing et Commerce International',
    'Finance et Comptabilité',
    'Management des Organisations',
  ],
  'Communication et sciences humaines': [
    'Communication Digitale et Médias',
    'Relations Publiques et Événementiel',
    'Sciences Sociales et Développement',
  ],
};

/** Années d'études (cycles LMD) */
export const ANNEES = ['Licence 1', 'Licence 2', 'Licence 3', 'Master 1', 'Master 2'] as const;
export type Annee = typeof ANNEES[number];

/** Clé secrète administrative pour les enseignants */
export const CLE_ENSEIGNANT = 'ENS-ESGIS-2026';

// ─────────────────────────────────────────────────────────────────────────────
// INTERFACES
// ─────────────────────────────────────────────────────────────────────────────

export interface Utilisateur {
  id: string;
  nom: string;
  prenom: string;
  matricule: string;
  motDePasseHash: string;
  role: Role;
  // Uniquement pour les étudiants
  pole?: Pole;
  filiere?: Filiere;
  specialite?: string;
  annee?: Annee;
  createdAt: string;
}

export interface Salle {
  id: string;
  nom: string;
  capacite: number;
  batiment: string;
  campus: Pole;
  statut: StatutSalle;
  description?: string;
}

export interface Reservation {
  id: string;
  salleId: string;
  enseignantId: string;         // ID de l'utilisateur (enseignant ou admin) qui a créé
  titre: string;
  description?: string;
  date: string;                 // Format YYYY-MM-DD
  heureDebut: string;           // Format HH:MM
  heureFin: string;             // Format HH:MM
  pole: Pole;
  filiere: Filiere;
  specialite: string;
  annee: Annee;
  createdAt: string;
}

export interface Session {
  utilisateurId: string;
  matricule: string;
  role: Role;
  nom: string;
  prenom: string;
  pole?: Pole;
  filiere?: Filiere;
  specialite?: string;
  annee?: Annee;
}

// ─────────────────────────────────────────────────────────────────────────────
// HACHAGE DU MOT DE PASSE (simple, côté client)
// Pour une application localStorage sans réseau, on utilise un hachage
// déterministe basé sur djb2 + sel fixe pour éviter le stockage en clair.
// ─────────────────────────────────────────────────────────────────────────────

function hashMotDePasse(motDePasse: string): string {
  const sel = 'SGS-ESGIS-2026-SALT';
  const chaine = sel + motDePasse + sel;
  let hash = 5381;
  for (let i = 0; i < chaine.length; i++) {
    hash = ((hash << 5) + hash) ^ chaine.charCodeAt(i);
    hash = hash & hash; // Conversion en 32 bits
  }
  // On encode en base 36 et on ajoute un préfixe pour reconnaître les hachés
  return 'sgs$' + Math.abs(hash).toString(36) + chaine.length.toString(36);
}

// ─────────────────────────────────────────────────────────────────────────────
// GÉNÉRATEUR D'ID UNIQUE
// ─────────────────────────────────────────────────────────────────────────────

function genId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/**
 * Retourne la date locale du jour au format YYYY-MM-DD, sans dépendance
 * à UTC, pour éviter les décalages liés aux fuseaux horaires.
 */
function dateLocaleAujourdhui(): string {
  const d = new Date();
  const annee = d.getFullYear();
  const mois  = String(d.getMonth() + 1).padStart(2, '0');
  const jour  = String(d.getDate()).padStart(2, '0');
  return `${annee}-${mois}-${jour}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// CLÉS localStorage
// ─────────────────────────────────────────────────────────────────────────────

const CLE_UTILISATEURS = 'sgs:utilisateurs';
const CLE_SALLES       = 'sgs:salles';
const CLE_RESERVATIONS = 'sgs:reservations';
const CLE_SESSION      = 'sgs:session';

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS DE LECTURE / ÉCRITURE
// ─────────────────────────────────────────────────────────────────────────────

function lire<T>(cle: string): T[] {
  try {
    const raw = localStorage.getItem(cle);
    if (!raw) return [];
    return JSON.parse(raw) as T[];
  } catch {
    return [];
  }
}

function ecrire<T>(cle: string, data: T[]): void {
  localStorage.setItem(cle, JSON.stringify(data));
}

// ─────────────────────────────────────────────────────────────────────────────
// INITIALISATION — données de démonstration
// ─────────────────────────────────────────────────────────────────────────────

export function initialiserStore(): void {
  // Ne réinitialiser que si les données sont absentes
  if (!localStorage.getItem('sgs:init')) {
    // Compte administrateur par défaut
    const adminDefaut: Utilisateur = {
      id: genId(),
      nom: 'ESGIS',
      prenom: 'Administrateur',
      matricule: 'ADMIN-001',
      motDePasseHash: hashMotDePasse('admin2026'),
      role: 'admin',
      createdAt: new Date().toISOString(),
    };
    ecrire(CLE_UTILISATEURS, [adminDefaut]);

    // Salles de démonstration pour chaque campus
    const sallesDemo: Salle[] = [
      // Adidogomé
      { id: genId(), nom: 'Amphi A', capacite: 200, batiment: 'Bloc A', campus: 'Adidogomé', statut: 'Disponible', description: 'Grand amphithéâtre principal' },
      { id: genId(), nom: 'Salle Info 101', capacite: 40, batiment: 'Bloc B', campus: 'Adidogomé', statut: 'Disponible', description: 'Salle informatique équipée' },
      { id: genId(), nom: 'Salle 201', capacite: 50, batiment: 'Bloc C', campus: 'Adidogomé', statut: 'Disponible' },
      { id: genId(), nom: 'Salle 202', capacite: 50, batiment: 'Bloc C', campus: 'Adidogomé', statut: 'Indisponible', description: 'En travaux' },
      // Avédji
      { id: genId(), nom: 'Amphi B', capacite: 150, batiment: 'Bâtiment Central', campus: 'Avédji', statut: 'Disponible' },
      { id: genId(), nom: 'Salle 101', capacite: 45, batiment: 'Bâtiment A', campus: 'Avédji', statut: 'Disponible' },
      { id: genId(), nom: 'Salle TP Info', capacite: 30, batiment: 'Bâtiment B', campus: 'Avédji', statut: 'Disponible', description: 'Travaux pratiques informatique' },
      // Kodjoviacopé
      { id: genId(), nom: 'Amphi C', capacite: 180, batiment: 'Bloc Principal', campus: 'Kodjoviacopé', statut: 'Disponible' },
      { id: genId(), nom: 'Salle de Conférence', capacite: 60, batiment: 'Bloc Admin', campus: 'Kodjoviacopé', statut: 'Disponible' },
      { id: genId(), nom: 'Laboratoire', capacite: 25, batiment: 'Bloc Science', campus: 'Kodjoviacopé', statut: 'Disponible' },
    ];
    ecrire(CLE_SALLES, sallesDemo);
    ecrire(CLE_RESERVATIONS, []);

    localStorage.setItem('sgs:init', '1');
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// GESTION DE LA SESSION
// ─────────────────────────────────────────────────────────────────────────────

export function getSession(): Session | null {
  try {
    const raw = localStorage.getItem(CLE_SESSION);
    if (!raw) return null;
    return JSON.parse(raw) as Session;
  } catch {
    return null;
  }
}

export function detruireSession(): void {
  localStorage.removeItem(CLE_SESSION);
}

// ─────────────────────────────────────────────────────────────────────────────
// AUTHENTIFICATION
// ─────────────────────────────────────────────────────────────────────────────

export interface ResultatConnexion {
  succes: boolean;
  session?: Session;
  erreur?: string;
}

/**
 * Connexion par matricule et mot de passe.
 * Retourne une erreur générique (sans révéler si c'est le matricule ou le MDP qui est faux).
 */
export function connecter(matricule: string, motDePasse: string): ResultatConnexion {
  if (!matricule.trim() || !motDePasse.trim()) {
    return { succes: false, erreur: 'Veuillez renseigner tous les champs.' };
  }

  const utilisateurs = lire<Utilisateur>(CLE_UTILISATEURS);
  const utilisateur = utilisateurs.find(
    (u) => u.matricule.toLowerCase() === matricule.trim().toLowerCase()
      && u.motDePasseHash === hashMotDePasse(motDePasse)
  );

  if (!utilisateur) {
    return { succes: false, erreur: 'Matricule ou mot de passe incorrect.' };
  }

  const session: Session = {
    utilisateurId: utilisateur.id,
    matricule: utilisateur.matricule,
    role: utilisateur.role,
    nom: utilisateur.nom,
    prenom: utilisateur.prenom,
    pole: utilisateur.pole,
    filiere: utilisateur.filiere,
    specialite: utilisateur.specialite,
    annee: utilisateur.annee,
  };

  localStorage.setItem(CLE_SESSION, JSON.stringify(session));
  return { succes: true, session };
}

// ─────────────────────────────────────────────────────────────────────────────
// INSCRIPTION
// ─────────────────────────────────────────────────────────────────────────────

export interface DonneesInscriptionEtudiant {
  nom: string;
  prenom: string;
  matricule: string;
  motDePasse: string;
  pole: Pole;
  filiere: Filiere;
  specialite: string;
  annee: Annee;
}

export interface DonneesInscriptionEnseignant {
  nom: string;
  prenom: string;
  matricule: string;
  motDePasse: string;
  cleSecrete: string;
}

export interface ResultatInscription {
  succes: boolean;
  erreur?: string;
}

/** Inscription d'un étudiant */
export function inscrireEtudiant(donnees: DonneesInscriptionEtudiant): ResultatInscription {
  const { nom, prenom, matricule, motDePasse, pole, filiere, specialite, annee } = donnees;

  // Validation des champs obligatoires
  if (!nom.trim() || !prenom.trim() || !matricule.trim() || !motDePasse.trim()
    || !pole || !filiere || !specialite || !annee) {
    return { succes: false, erreur: 'Tous les champs sont obligatoires.' };
  }

  if (motDePasse.length < 6) {
    return { succes: false, erreur: 'Le mot de passe doit contenir au moins 6 caractères.' };
  }

  const utilisateurs = lire<Utilisateur>(CLE_UTILISATEURS);

  // Vérification unicité du matricule
  if (utilisateurs.some((u) => u.matricule.toLowerCase() === matricule.trim().toLowerCase())) {
    return { succes: false, erreur: 'Ce matricule est déjà utilisé. Veuillez vous connecter.' };
  }

  const nouvelUtilisateur: Utilisateur = {
    id: genId(),
    nom: nom.trim(),
    prenom: prenom.trim(),
    matricule: matricule.trim().toUpperCase(),
    motDePasseHash: hashMotDePasse(motDePasse),
    role: 'etudiant',
    pole,
    filiere,
    specialite,
    annee,
    createdAt: new Date().toISOString(),
  };

  ecrire(CLE_UTILISATEURS, [...utilisateurs, nouvelUtilisateur]);
  return { succes: true };
}

/** Inscription d'un enseignant (avec clé secrète obligatoire) */
export function inscrireEnseignant(donnees: DonneesInscriptionEnseignant): ResultatInscription {
  const { nom, prenom, matricule, motDePasse, cleSecrete } = donnees;

  // Validation des champs
  if (!nom.trim() || !prenom.trim() || !matricule.trim() || !motDePasse.trim() || !cleSecrete.trim()) {
    return { succes: false, erreur: 'Tous les champs sont obligatoires.' };
  }

  // Vérification de la clé secrète — bloquant
  if (cleSecrete.trim() !== CLE_ENSEIGNANT) {
    return { succes: false, erreur: 'Clé administrative invalide. Inscription refusée.' };
  }

  if (motDePasse.length < 6) {
    return { succes: false, erreur: 'Le mot de passe doit contenir au moins 6 caractères.' };
  }

  const utilisateurs = lire<Utilisateur>(CLE_UTILISATEURS);

  if (utilisateurs.some((u) => u.matricule.toLowerCase() === matricule.trim().toLowerCase())) {
    return { succes: false, erreur: 'Ce matricule est déjà utilisé.' };
  }

  const nouvelEnseignant: Utilisateur = {
    id: genId(),
    nom: nom.trim(),
    prenom: prenom.trim(),
    matricule: matricule.trim().toUpperCase(),
    motDePasseHash: hashMotDePasse(motDePasse),
    role: 'enseignant',
    createdAt: new Date().toISOString(),
  };

  ecrire(CLE_UTILISATEURS, [...utilisateurs, nouvelEnseignant]);
  return { succes: true };
}

// ─────────────────────────────────────────────────────────────────────────────
// GESTION DES SALLES
// ─────────────────────────────────────────────────────────────────────────────

export function getSalles(): Salle[] {
  return lire<Salle>(CLE_SALLES);
}

export function getSalleById(id: string): Salle | undefined {
  return getSalles().find((s) => s.id === id);
}

export function getSallesParCampus(campus: Pole): Salle[] {
  return getSalles().filter((s) => s.campus === campus);
}

export interface ResultatSalle {
  succes: boolean;
  erreur?: string;
}

export function mettreAJourStatutSalle(salleId: string, statut: StatutSalle, session: Session): ResultatSalle {
  if (session.role !== 'admin') {
    return { succes: false, erreur: 'Accès refusé. Réservé à l\'administrateur.' };
  }
  const salles = getSalles();
  const idx = salles.findIndex((s) => s.id === salleId);
  if (idx === -1) return { succes: false, erreur: 'Salle introuvable.' };
  salles[idx] = { ...salles[idx], statut };
  ecrire(CLE_SALLES, salles);
  return { succes: true };
}

export function ajouterSalle(salle: Omit<Salle, 'id'>, session: Session): ResultatSalle {
  if (session.role !== 'admin') {
    return { succes: false, erreur: 'Accès refusé.' };
  }
  const salles = getSalles();
  const nouvelleSalle: Salle = { ...salle, id: genId() };
  ecrire(CLE_SALLES, [...salles, nouvelleSalle]);
  return { succes: true };
}

// ─────────────────────────────────────────────────────────────────────────────
// GESTION DES RÉSERVATIONS
// ─────────────────────────────────────────────────────────────────────────────

export function toutesLesReservations(): Reservation[] {
  return lire<Reservation>(CLE_RESERVATIONS);
}

/**
 * Retourne uniquement les réservations dont la date >= aujourd'hui.
 * C'est cette fonction qui est utilisée pour afficher le planning par défaut.
 */
export function getActiveReservations(): Reservation[] {
  const dateAujourdhuiStr = dateLocaleAujourdhui();
  return toutesLesReservations().filter((r) => r.date >= dateAujourdhuiStr);
}

/** Retourne les réservations passées (pour l'onglet Historique) */
export function getHistoriqueReservations(): Reservation[] {
  const dateAujourdhuiStr = dateLocaleAujourdhui();
  return toutesLesReservations().filter((r) => r.date < dateAujourdhuiStr);
}

/** Filtre les réservations actives selon le profil étudiant */
export function getReservationsFiltrees(
  reservations: Reservation[],
  filtre: { pole?: Pole; filiere?: Filiere; specialite?: string; annee?: Annee }
): Reservation[] {
  return reservations.filter((r) => {
    if (filtre.pole && r.pole !== filtre.pole) return false;
    if (filtre.filiere && r.filiere !== filtre.filiere) return false;
    if (filtre.specialite && r.specialite !== filtre.specialite) return false;
    if (filtre.annee && r.annee !== filtre.annee) return false;
    return true;
  });
}

export interface DonneesReservation {
  salleId: string;
  titre: string;
  description?: string;
  date: string;
  heureDebut: string;
  heureFin: string;
  pole: Pole;
  filiere: Filiere;
  specialite: string;
  annee: Annee;
}

export interface ResultatReservation {
  succes: boolean;
  erreur?: string;
  reservation?: Reservation;
}

/**
 * Moteur anticollision avancé :
 * 1. Vérifie que la salle est Disponible.
 * 2. Vérifie qu'aucune autre réservation n'occupe cette salle sur ce créneau (à la minute près).
 */
function verifierDisponibiliteSalle(
  salleId: string,
  date: string,
  heureDebut: string,
  heureFin: string,
  excludeId?: string
): { disponible: boolean; raison?: string } {
  // Vérification du statut de la salle
  const salle = getSalleById(salleId);
  if (!salle) return { disponible: false, raison: 'Salle introuvable.' };
  if (salle.statut === 'Indisponible') {
    return { disponible: false, raison: `La salle "${salle.nom}" est indisponible (travaux/maintenance).` };
  }

  // Conversion des heures en minutes pour comparaison précise
  const toMinutes = (heure: string): number => {
    const [h, m] = heure.split(':').map(Number);
    return h * 60 + m;
  };

  const debutNouv = toMinutes(heureDebut);
  const finNouv   = toMinutes(heureFin);

  if (debutNouv >= finNouv) {
    return { disponible: false, raison: 'L\'heure de fin doit être postérieure à l\'heure de début.' };
  }

  // Vérification des conflits
  const reservations = toutesLesReservations();
  const conflit = reservations.find((r) => {
    if (r.id === excludeId) return false;
    if (r.salleId !== salleId || r.date !== date) return false;

    const debutExist = toMinutes(r.heureDebut);
    const finExist   = toMinutes(r.heureFin);

    // Chevauchement : les intervalles se croisent si début1 < fin2 ET début2 < fin1
    return debutNouv < finExist && debutExist < finNouv;
  });

  if (conflit) {
    const salleConflite = getSalleById(conflit.salleId);
    return {
      disponible: false,
      raison: `Conflit détecté : "${conflit.titre}" occupe déjà ${salleConflite?.nom || 'cette salle'} de ${conflit.heureDebut} à ${conflit.heureFin} ce jour-là.`,
    };
  }

  return { disponible: true };
}

/** Crée une réservation après vérifications de sécurité */
export function creerReservation(donnees: DonneesReservation, session: Session): ResultatReservation {
  // Seuls les enseignants et l'admin peuvent créer des réservations
  if (session.role === 'etudiant') {
    return { succes: false, erreur: 'Les étudiants ne peuvent pas créer de réservations.' };
  }

  // Validation des champs obligatoires
  const { salleId, titre, date, heureDebut, heureFin, pole, filiere, specialite, annee } = donnees;
  if (!salleId || !titre.trim() || !date || !heureDebut || !heureFin || !pole || !filiere || !specialite || !annee) {
    return { succes: false, erreur: 'Tous les champs obligatoires doivent être remplis.' };
  }

  // Vérification que la date n'est pas dans le passé (comparaison locale)
  const aujourd_hui = dateLocaleAujourdhui();
  if (date < aujourd_hui) {
    return { succes: false, erreur: 'Impossible de planifier un cours à une date passée.' };
  }

  // Moteur anticollision
  const dispo = verifierDisponibiliteSalle(salleId, date, heureDebut, heureFin);
  if (!dispo.disponible) {
    return { succes: false, erreur: dispo.raison };
  }

  const reservation: Reservation = {
    id: genId(),
    salleId,
    enseignantId: session.utilisateurId,
    titre: titre.trim(),
    description: donnees.description?.trim(),
    date,
    heureDebut,
    heureFin,
    pole,
    filiere,
    specialite,
    annee,
    createdAt: new Date().toISOString(),
  };

  const reservations = toutesLesReservations();
  ecrire(CLE_RESERVATIONS, [...reservations, reservation]);
  return { succes: true, reservation };
}

/** Supprime une réservation avec vérification des droits (non-répudiation) */
export interface ResultatSuppression {
  succes: boolean;
  erreur?: string;
}

export function supprimerReservation(reservationId: string, session: Session): ResultatSuppression {
  const reservations = toutesLesReservations();
  const reservation = reservations.find((r) => r.id === reservationId);

  if (!reservation) {
    return { succes: false, erreur: 'Réservation introuvable.' };
  }

  // Règle de non-répudiation : seul le créateur ou l'admin peut supprimer
  if (session.role !== 'admin' && reservation.enseignantId !== session.utilisateurId) {
    return { succes: false, erreur: 'Accès refusé : vous ne pouvez annuler que vos propres cours.' };
  }

  ecrire(CLE_RESERVATIONS, reservations.filter((r) => r.id !== reservationId));
  return { succes: true };
}

// ─────────────────────────────────────────────────────────────────────────────
// STATISTIQUES (Tableau de bord Admin)
// ─────────────────────────────────────────────────────────────────────────────

export interface StatsCampus {
  campus: Pole;
  totalSalles: number;
  sallesDisponibles: number;
  sallesIndisponibles: number;
  reservationsActives: number;
  tauxOccupation: number; // en pourcentage
}

export function getStatistiquesParCampus(): StatsCampus[] {
  const salles = getSalles();
  const reservationsActives = getActiveReservations();

  return POLES.map((campus) => {
    const sallesCampus = salles.filter((s) => s.campus === campus);
    const sallesDisponibles = sallesCampus.filter((s) => s.statut === 'Disponible').length;
    const sallesIndisponibles = sallesCampus.filter((s) => s.statut === 'Indisponible').length;

    // Réservations actives sur ce campus
    const idsSallesCampus = new Set(sallesCampus.map((s) => s.id));
    const resCampus = reservationsActives.filter((r) => idsSallesCampus.has(r.salleId));

    const tauxOccupation = sallesCampus.length > 0
      ? Math.round((sallesIndisponibles / sallesCampus.length) * 100)
      : 0;

    return {
      campus,
      totalSalles: sallesCampus.length,
      sallesDisponibles,
      sallesIndisponibles,
      reservationsActives: resCampus.length,
      tauxOccupation,
    };
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// PURGE ADMINISTRATIVE
// ─────────────────────────────────────────────────────────────────────────────

/** Purge toutes les réservations passées (admin uniquement) */
export function purgerHistorique(session: Session): ResultatSuppression {
  if (session.role !== 'admin') {
    return { succes: false, erreur: 'Accès refusé.' };
  }
  const actives = getActiveReservations();
  ecrire(CLE_RESERVATIONS, actives);
  return { succes: true };
}

// ─────────────────────────────────────────────────────────────────────────────
// LISTE DES UTILISATEURS (admin)
// ─────────────────────────────────────────────────────────────────────────────

export function getUtilisateurs(session: Session): Utilisateur[] {
  if (session.role !== 'admin') return [];
  return lire<Utilisateur>(CLE_UTILISATEURS);
}

export function getEnseignantById(id: string): Pick<Utilisateur, 'nom' | 'prenom' | 'matricule'> | undefined {
  const utilisateurs = lire<Utilisateur>(CLE_UTILISATEURS);
  const u = utilisateurs.find((u) => u.id === id);
  if (!u) return undefined;
  return { nom: u.nom, prenom: u.prenom, matricule: u.matricule };
}
