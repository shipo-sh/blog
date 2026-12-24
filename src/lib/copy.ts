export type Lang = 'fr' | 'en';
export const LANGS: Lang[] = ['fr', 'en'];
export const otherOf = (lang: Lang): Lang => (lang === 'fr' ? 'en' : 'fr');
/** French at the root, English under /en. */
export const href = (lang: Lang, slug = '') => (lang === 'fr' ? `/${slug}` : `/en/${slug}`);
export const SITE = 'https://www.shipo.sh';

/** Every word of the blog that is not in content/. */
export const COPY = {
  fr: {
    title: 'Le carnet de bord de Shipo', heading: 'Le carnet de bord',
    description: 'Mettre une app en ligne, la garder en vie, travailler avec des agents de code : ce que nous apprenons en construisant Shipo, et des guides à suivre pas à pas.',
    lead: 'Des guides à suivre pas à pas, et ce que nous apprenons en construisant Shipo.',
    site: 'Retour au site', docs: 'Docs', console: 'Console', join: 'Rejoindre la bêta', joinHref: 'https://www.shipo.sh/#acces', other: 'English', locale: 'fr-FR',
    updated: 'Mis à jour le', read: (n: number) => `${n} min de lecture`, by: 'L’équipe Shipo', more: 'À lire aussi', all: 'Tous les articles', copy: 'Copier', copied: 'Copié', say: 'Dites à votre agent',
    end: { title: 'Mettez votre app en ligne avec Shipo', text: 'Un dossier, une commande, une adresse. Shipo est en bêta privée : l’accès s’ouvre par vagues.' },
  },
  en: {
    title: 'The Shipo logbook', heading: 'The logbook',
    description: 'Putting an app online, keeping it alive, working with coding agents: what we learn while building Shipo, and guides to follow step by step.',
    lead: 'Guides to follow step by step, and what we learn while building Shipo.',
    site: 'Back to the site', docs: 'Docs', console: 'Console', join: 'Join the beta', joinHref: 'https://www.shipo.sh/en/#signup', other: 'Français', locale: 'en-GB',
    updated: 'Updated', read: (n: number) => `${n} min read`, by: 'The Shipo team', more: 'Also worth reading', all: 'All articles', copy: 'Copy', copied: 'Copied', say: 'Tell your agent',
    end: { title: 'Put your app online with Shipo', text: 'One folder, one command, one address. Shipo is in private beta: access opens in waves.' },
  },
} as const;
