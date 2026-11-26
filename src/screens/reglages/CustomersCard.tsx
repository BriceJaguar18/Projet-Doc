import { useState } from 'react';
import { useKiosk } from '../../KioskContext';
import { normalizeName } from '../../domain/customers';
import { frenchDate } from '../../domain/sales';

const SHOWN = 30;

/** Réglages : consulter et nettoyer le fichier clients (fautes de frappe, demande d'un client). */
export function CustomersCard() {
  const { customers, store, run, confirm, toast } = useKiosk();
  const [search, setSearch] = useState('');
  const q = normalizeName(search);
  const list = customers
    .filter((c) => !q || normalizeName(c.name).includes(q))
    .sort((a, b) => b.orders - a.orders || a.name.localeCompare(b.name, 'fr'));

  const remove = async (key: string, name: string) => {
    if (await confirm(`Retirer « ${name} » du fichier clients ? Ses commandes passées ne changent pas.`, 'Retirer')) {
      run(store.deleteCustomer(key));
      toast(`${name} retiré du fichier clients`);
    }
  };

  return (
    <section className="card card-wide" data-testid="customers-card">
      <h2>Clients ({customers.length})</h2>
      <p className="muted">
        Chaque commande enregistre le nom du client ; ces noms sont ensuite proposés pendant la saisie. Seul le nom est
        gardé, avec le nombre de commandes et la date de la dernière. Retirez un nom mal orthographié, ou à la demande
        d'un client.
      </p>
      <input
        id="clients-recherche"
        placeholder="Rechercher un client…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      {list.length === 0 ? (
        <p className="muted">{customers.length === 0 ? 'Aucun client pour le moment.' : 'Aucun client trouvé.'}</p>
      ) : (
        <ul className="customer-list">
          {list.slice(0, SHOWN).map((c) => (
            <li key={c.key}>
              <span className="customer-name">{c.name}</span>
              <span className="muted small">
                {c.orders} commande{c.orders > 1 ? 's' : ''} · dernière le {frenchDate(c.lastDate)}
              </span>
              <button
                type="button"
                className="btn btn-ghost btn-danger btn-small"
                aria-label={`Retirer ${c.name}`}
                onClick={() => void remove(c.key, c.name)}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
      {list.length > SHOWN && (
        <p className="muted small">
          {list.length - SHOWN} autre(s) client(s) : affinez la recherche pour les afficher.
        </p>
      )}
    </section>
  );
}
