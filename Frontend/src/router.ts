import { Pong1v1View } from './views/Pong1v1View.js';
import { Pong2v2View } from './views/Pong2v2View.js';
import { MultiplayerView } from './views/MultiplayerView.js';
import { TournamentView } from './views/TournamentView.js';
import { HomeView } from './views/HomeView.js';

type Route = {
  path: string;
  render: () => HTMLElement;
};

const routes: Route[] = [
  { path: '/', render: HomeView },
  { path: '/1v1', render: Pong1v1View },
  { path: '/2v2', render: Pong2v2View },
  { path: '/multiplayer', render: MultiplayerView },
  { path: '/tournament', render: TournamentView },
];

let currentPath = '/';

/**
 * Initializes the router: sets up popstate and initial render.
 */
export function initRouter(app: HTMLElement): void {
  renderRoute(app);
  window.addEventListener('popstate', () => {
    currentPath = window.location.pathname;
    renderRoute(app);
  });
}

/**
 * Navigates to a new route without full page reload.
 */
export function navigateTo(path: string): void {
  if (path === currentPath) return;
  currentPath = path;
  history.pushState(null, '', path);
  const app = document.getElementById('app');
  if (app) renderRoute(app);
}

/**
 * Renders the view for the current route.
 */
function renderRoute(app: HTMLElement): void {
  const route = routes.find((r) => r.path === currentPath) || routes[0];
  app.innerHTML = '';
  app.appendChild(route.render());
}