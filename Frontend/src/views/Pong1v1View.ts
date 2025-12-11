import { createElement } from '../utils/dom.js';
import { Navbar } from '../components/Navbar.js';

/**
 * Renders the 1 vs 1 Pong view.
 */
export function Pong1v1View(): HTMLElement {
  return viewTemplate('1 vs 1', 'Dos jugadores compiten cabeza a cabeza.');
}

function viewTemplate(title: string, subtitle: string): HTMLElement {
  return createElement(
    'div',
    { className: 'w-full max-w-3xl space-y-6' },
    null,
    Navbar(),
    createElement('h2', { className: 'text-3xl font-bold text-center' }, title),
    createElement('p', { className: 'text-gray-400 text-center' }, subtitle),
    gamePlaceholder()
  );
}

/**
 * Placeholder for future canvas/game integration.
 */
function gamePlaceholder(): HTMLElement {
  return createElement(
    'div',
    {
      className:
        'w-full h-96 bg-gray-800 rounded-xl flex items-center justify-center border-2 border-dashed border-gray-700',
    },
    '🎮 Canvas de Pong (próximamente)'
  );
}