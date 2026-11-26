import { describe, expect, it } from 'vitest';
import { customerKey, normalizeName, suggestCustomers } from '../src/domain/customers';
import type { Customer } from '../src/domain/types';

const c = (name: string, orders = 1, lastDate = '2026-11-20'): Customer => ({
  key: customerKey(name),
  name,
  orders,
  lastDate,
});

describe('fichier clients', () => {
  it('compare les noms sans accents ni majuscules', () => {
    expect(normalizeName('  Élodie   MARTIN ')).toBe('elodie martin');
    expect(customerKey('Élodie Martin')).toBe(customerKey('elodie martin'));
    expect(customerKey('A/B')).toBe('c-a-b');
  });

  const customers = [
    c('Dupont', 12, '2026-11-25'),
    c('Dupuis', 3, '2026-11-24'),
    c('Jean Dupré', 1, '2026-10-01'),
    c('Élodie Martin', 5),
    c('Martinez', 8),
    c('Lambert'),
  ];

  it('propose d’abord les noms qui commencent par le texte, les plus fidèles en premier', () => {
    expect(suggestCustomers(customers, 'dup').map((x) => x.name)).toEqual(['Dupont', 'Dupuis', 'Jean Dupré']);
  });

  it('trouve un nom sans tenir compte des accents ni de l’ordre des mots', () => {
    expect(suggestCustomers(customers, 'elo').map((x) => x.name)).toEqual(['Élodie Martin']);
    expect(suggestCustomers(customers, 'martin').map((x) => x.name)).toEqual(['Martinez', 'Élodie Martin']);
    expect(suggestCustomers(customers, 'martin elo').map((x) => x.name)).toEqual(['Élodie Martin']);
  });

  it('ne propose rien si le nom est vide ou déjà exact', () => {
    expect(suggestCustomers(customers, '  ')).toEqual([]);
    expect(suggestCustomers(customers, 'dupont')).toEqual([]);
  });

  it('limite le nombre de propositions', () => {
    expect(suggestCustomers(customers, 'a', 2)).toHaveLength(2);
  });
});
