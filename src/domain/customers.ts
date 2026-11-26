import type { Customer } from './types';

/**
 * Fichier clients : uniquement le nom (pas de téléphone ni d'adresse), le nombre de commandes
 * et la date de la dernière. Sert à proposer le nom pendant la saisie d'une commande.
 */

/** « Élodie  MARTIN » → « elodie martin » (comparaison sans accents ni majuscules). */
export function normalizeName(name: string): string {
  return name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
}

/** Identifiant du client (utilisable comme identifiant de document Firestore). */
export function customerKey(name: string): string {
  return `c-${normalizeName(name).replace(/\//g, '-')}`;
}

/**
 * Noms proposés pendant la saisie : d'abord ceux qui commencent par le texte tapé, puis ceux
 * dont un mot commence par ce texte, puis ceux qui le contiennent. À égalité, les clients
 * les plus fidèles puis les plus récents d'abord. Rien n'est proposé si le nom tapé existe déjà tel quel.
 */
export function suggestCustomers(customers: Customer[], typed: string, limit = 6): Customer[] {
  const q = normalizeName(typed);
  if (!q) return [];
  const words = q.split(' ');
  const scored: Array<{ c: Customer; rank: number }> = [];
  for (const c of customers) {
    const n = normalizeName(c.name);
    if (n === q) return [];
    const nameWords = n.split(' ');
    let rank = -1;
    if (n.startsWith(q)) rank = 0;
    else if (words.every((w) => nameWords.some((nw) => nw.startsWith(w)))) rank = 1;
    else if (n.includes(q)) rank = 2;
    if (rank >= 0) scored.push({ c, rank });
  }
  return scored
    .sort(
      (a, b) =>
        a.rank - b.rank ||
        b.c.orders - a.c.orders ||
        b.c.lastDate.localeCompare(a.c.lastDate) ||
        a.c.name.localeCompare(b.c.name, 'fr'),
    )
    .slice(0, limit)
    .map((x) => x.c);
}
