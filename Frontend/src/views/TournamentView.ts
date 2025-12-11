import { createElement } from '../utils/dom.js';
import { Navbar } from '../components/Navbar.js';

export function TournamentView(): HTMLElement {
  return viewTemplate('Torneo', 'Crea o únete a un torneo de eliminación directa. Hasta 16 jugadores.');
}

function viewTemplate(title: string, subtitle: string): HTMLElement {
  return createElement(
    'div',
    { className: 'w-full max-w-3xl space-y-6' },
    null,
    Navbar(),
    createElement('h2', { className: 'text-3xl font-bold text-center' }, title),
    createElement('p', { className: 'text-gray-400 text-center' }, subtitle),
    tournamentControls()
  );
}

function tournamentControls(): HTMLElement {
  const div = createElement('div', { className: 'space-y-4' });

  const createBtn = createElement(
    'button',
    {
      type: 'button',
      className:
        'w-full py-3 bg-green-600 hover:bg-green-700 rounded-lg font-medium transition-colors',
    },
    '🆕 Crear Torneo'
  ) as HTMLButtonElement;

  const joinBtn = createElement(
    'button',
    {
      type: 'button',
      className:
        'w-full py-3 bg-purple-600 hover:bg-purple-700 rounded-lg font-medium transition-colors',
    },
    '🔍 Unirse a Torneo'
  ) as HTMLButtonElement;

  div.appendChild(createBtn);
  div.appendChild(joinBtn);

  // Future: bind to API calls
  createBtn.addEventListener('click', () => alert('Crear torneo → /api/tournament (POST)'));
  joinBtn.addEventListener('click', () => alert('Buscar torneo → /api/tournament (GET)'));

  return div;
}