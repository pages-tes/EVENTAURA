/**
 * EVENTAURA - Constants & Club Information
 * ==========================================
 * Informations centralisées du club universitaire EVENTAURA
 */

export const CLUB_INFO = {
  name: 'EVENTAURA',
  sigle: 'EVA',
  etablissement: 'École Normale Supérieure de Casablanca',
  universite: 'Université Hassan II de Casablanca',
  dateCreation: '06 octobre 2025',
  signature: 'Là où chaque événement devient inoubliable',
  slogan: 'Créer des moments, unir les passions, laisser une empreinte',
  email: 'eventauraensiens@gmail.com',
  phones: [
    { raw: '0629477849', display: '06 29 47 78 49', tel: 'tel:0629477849' },
    { raw: '0630565387', display: '06 30 56 53 87', tel: 'tel:0630565387' },
  ],
};

export const DOMAINS = [
  {
    id: 1,
    name: 'Art',
    icon: '🎨',
    color: '#D8B77A',
    description: 'Expression artistique, créativité et esthétique sous toutes leurs formes. Ateliers, expositions et spectacles.',
  },
  {
    id: 2,
    name: 'Culture',
    icon: '📚',
    color: '#5B8C8D',
    description: 'Promouvoir la diversité culturelle, le patrimoine et les échanges interculturels entre étudiants.',
  },
  {
    id: 3,
    name: 'Sport',
    icon: '⚽',
    color: '#C0392B',
    description: 'Compétitions, tournois et activités sportives pour renforcer l\'esprit d\'équipe et le bien-être.',
  },
  {
    id: 4,
    name: 'Social',
    icon: '🤝',
    color: '#27AE60',
    description: 'Actions solidaires, bénévolat et engagement communautaire au service de la société.',
  },
];

export const NAV_LINKS = [
  { label: 'Accueil', path: '/' },
  { label: 'Nos Domaines', path: '/domains' },
  { label: 'Événements', path: '/events' },
  { label: 'Actualités', path: '/news' },
  { label: 'Le Club', path: '/about' },
  { label: 'Contact', path: '/contact' },
];

export const PAST_EVENTS = [
  {
    id: 1,
    title: 'AURA DAY',
    domain: 'Culture',
    icon: '✨',
    date: '2025-2026',
    description: 'Une journée exceptionnelle dédiée à la célébration de l\'esprit EVENTAURA. Activités variées, ateliers créatifs et moments de partage inoubliables entre les membres du club et la communauté universitaire.',
    highlights: ['Ateliers créatifs', 'Performances artistiques', 'Rencontres & networking'],
  },
  {
    id: 2,
    title: 'Voyage à Ifrane, Michlifen et Azrou',
    domain: 'Social',
    icon: '🏔️',
    date: '2025-2026',
    description: 'Un voyage mémorable à travers les plus beaux paysages du Moyen Atlas marocain. Découverte d\'Ifrane, la « Petite Suisse » du Maroc, des pistes de Michlifen et de la cité historique d\'Azrou.',
    highlights: ['Découverte culturelle', 'Randonnée nature', 'Cohésion d\'équipe'],
  },
  {
    id: 3,
    title: 'AURA GAME',
    domain: 'Sport',
    icon: '🏆',
    date: '2025-2026',
    description: 'Compétition sportive inter-filières organisée à l\'ENS de Casablanca. Tournois de football, basketball et autres sports collectifs dans une ambiance festive et compétitive.',
    highlights: ['Tournois sportifs', 'Esprit d\'équipe', 'Fair-play & compétition'],
  },
  {
    id: 4,
    title: 'Action Solidaire : Distribution de Ftour',
    domain: 'Social',
    icon: '🌙',
    date: 'Ramadan 2025-2026',
    description: 'Action caritative organisée pendant le mois sacré de Ramadan. Distribution de repas de Ftour aux personnes en situation de précarité, incarnant les valeurs de solidarité et de partage du club.',
    highlights: ['Solidarité', 'Partage & générosité', 'Engagement social'],
  },
];

export const UPCOMING_EVENTS = [
  {
    id: 1,
    title: 'Événement à venir',
    domain: 'Art',
    icon: '🎭',
    date: 'Bientôt',
    description: 'De nouveaux événements passionnants sont en cours de préparation. Restez connectés !',
  },
];

export const EXECUTIVE_OFFICERS = [
  { role: 'Président', name: 'MOSTAFA AIT DAOUD', icon: '👑', mandate: 'Mandat 2026–2027' },
  { role: 'Vice-présidente', name: 'AHLAM ENNOURY', icon: '⭐', mandate: 'Mandat 2026–2027' },
  { role: 'Secrétaire générale', name: 'HIBA SAOUD', icon: '📋', mandate: 'Mandat 2026–2027' },
  { role: 'Trésorière', name: 'LAILA AIT ABDELLAH', icon: '💰', mandate: 'Mandat 2026–2027' },
];

export const ACTIVITY_POLES = [
  {
    pole: 'Pôle Média',
    icon: '🎬',
    description: 'Production audiovisuelle, couverture vidéo/photo et création de contenus de marque.',
    members: ['ABDELALI EZZOHRY', 'SANAE AIBOUSS'],
  },
  {
    pole: 'Pôle Social',
    icon: '🤝',
    description: 'Actions solidaires, distribution caritative, bénévolat et inclusion communautaire.',
    members: ['SARA YAHYA', 'SOUKAINA SAHRAOUI'],
  },
  {
    pole: 'Pôle Logistique',
    icon: '⚙️',
    description: 'Planification matérielle, coordination opérationnelle sur site et régie technique.',
    members: ['ABDESSAMAD AIT BOUYOUB', 'ABDELLATIF AIT OUAKRIM'],
  },
  {
    pole: 'Pôle Communication',
    icon: '📢',
    description: 'Relations publiques, communication digitale, réseaux sociaux et diffusion sur le campus.',
    members: ['LOUBNA SABBAR', 'AYA ABOULOULA'],
  },
  {
    pole: 'Pôle Sponsoring',
    icon: '💼',
    description: 'Recherche de partenariats stratégiques, sponsoring entreprises et mécénat.',
    members: ['ABDELMOUGHITE REBBIANA'],
  },
];

export const EXECUTIVE_BOARD = [
  ...EXECUTIVE_OFFICERS.map(o => ({ role: o.role, name: o.name, icon: o.icon })),
  { role: 'Pôle Média', name: 'ABDELALI EZZOHRY, SANAE AIBOUSS', icon: '🎬' },
  { role: 'Pôle Social', name: 'SARA YAHYA, SOUKAINA SAHRAOUI', icon: '🤝' },
  { role: 'Pôle Logistique', name: 'ABDESSAMAD AIT BOUYOUB, ABDELLATIF AIT OUAKRIM', icon: '⚙️' },
  { role: 'Pôle Communication', name: 'LOUBNA SABBAR, AYA ABOULOULA', icon: '📢' },
  { role: 'Pôle Sponsoring', name: 'ABDELMOUGHITE REBBIANA', icon: '💼' },
];

export const VALUES = [
  {
    title: 'Excellence',
    icon: '💎',
    description: 'Viser l\'excellence dans chaque événement, chaque projet et chaque initiative que nous entreprenons.',
  },
  {
    title: 'Solidarité',
    icon: '🤲',
    description: 'Cultiver l\'entraide et la solidarité au sein de notre communauté universitaire et au-delà.',
  },
  {
    title: 'Créativité',
    icon: '💡',
    description: 'Encourager l\'innovation et la créativité pour proposer des expériences uniques et mémorables.',
  },
  {
    title: 'Engagement',
    icon: '🔥',
    description: 'S\'engager avec passion et dévouement pour faire rayonner notre club et notre université.',
  },
  {
    title: 'Inclusion',
    icon: '🌍',
    description: 'Accueillir la diversité et garantir un espace ouvert à tous, sans distinction aucune.',
  },
  {
    title: 'Leadership',
    icon: '🚀',
    description: 'Développer les compétences de leadership et inspirer les futures générations d\'étudiants.',
  },
];

export const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:8000/api';

export const STORAGE_BASE_URL = (process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:8000/api')
  .replace(/\/api\/?$/, '') + '/storage';

/**
 * Résout une URL d'image compatible avec les chemins locaux Laravel (/storage/...)
 * et les URL externes (https://...)
 */
export const getImageUrl = (imagePath, fallback = '') => {
  if (!imagePath) return fallback;
  if (
    imagePath.startsWith('http://') ||
    imagePath.startsWith('https://') ||
    imagePath.startsWith('data:') ||
    imagePath.startsWith('blob:')
  ) {
    return imagePath;
  }
  const cleanPath = imagePath.startsWith('/') ? imagePath.slice(1) : imagePath;
  return `${STORAGE_BASE_URL}/${cleanPath}`;
};
