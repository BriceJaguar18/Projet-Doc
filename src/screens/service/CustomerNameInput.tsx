import { useState } from 'react';
import { useKiosk } from '../../KioskContext';
import { suggestCustomers } from '../../domain/customers';
import { frenchDate } from '../../domain/sales';

/** Champ « Nom du client » qui propose les clients déjà connus pendant la saisie. */
export function CustomerNameInput(props: { value: string; onChange: (name: string) => void }) {
  const { customers } = useKiosk();
  const [open, setOpen] = useState(false);
  const suggestions = open ? suggestCustomers(customers, props.value) : [];

  const choose = (name: string) => {
    props.onChange(name);
    setOpen(false);
  };

  return (
    <div className="name-field">
      <input
        id="commande-nom"
        className="input-lg"
        placeholder="Nom"
        value={props.value}
        autoComplete="off"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={suggestions.length > 0}
        aria-controls="noms-proposes"
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onChange={(e) => {
          props.onChange(e.target.value);
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setOpen(false);
          if (e.key === 'Enter' && suggestions.length > 0) {
            e.preventDefault();
            choose(suggestions[0].name);
          }
        }}
        data-testid="input-name"
      />
      {suggestions.length > 0 && (
        <ul className="suggestions" id="noms-proposes" role="listbox" data-testid="name-suggestions">
          {suggestions.map((c) => (
            <li key={c.key} role="option" aria-selected={false}>
              <button
                type="button"
                // Garde le clavier ouvert et évite que le champ perde le focus avant le choix.
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => choose(c.name)}
              >
                <strong>{c.name}</strong>
                <small>
                  {c.orders} commande{c.orders > 1 ? 's' : ''} · dernière le {frenchDate(c.lastDate)}
                </small>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
