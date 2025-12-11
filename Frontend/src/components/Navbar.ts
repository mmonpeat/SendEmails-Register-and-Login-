import { createElement } from '../utils/dom.js';
import { navigateTo } from '../router.js';
import { translations, type Language, type Translations, getCurrentLanguage, setCurrentLanguage } from './translations.js';


/**
 * Creates the main navigation bar.
 */
export function Navbar(): HTMLElement {
  const nav = createElement(
    'nav',
    { className: 'fixed top-0 left-0 w-full z-50 flex justify-between items-center p-4 bg-gray-800 text-white shadow-lg' },
    null,
    createElement(
      'div',
      { className: 'space-x-2' },
      null,
      createNavButton('home', '/'),
      createNavButton('oneVsOne', '/1v1'),
      createNavButton('twoVsTwo', '/2v2'),
      createNavButton('multiplayer', '/multiplayer'),
      createNavButton('tournament', '/tournament')
    ),
    createLanguageSwitcher()
  );
  return nav;
}

/**
 * Creates a styled navigation button.
 */
function createNavButton(textKey: keyof Translations, path: string): HTMLButtonElement {
  const currentLang = getCurrentLanguage();
  const btn = createElement(
    'button',
    {
      type: 'button',
      className: 'px-4 py-2 rounded-md bg-gray-700 hover:bg-gray-600 transition-colors',
      'data-key': textKey // Guardamos la clave para poder actualizar el texto
    },
    translations[currentLang][textKey] // Texto según idioma actual
  ) as HTMLButtonElement;

  btn.addEventListener('click', () => navigateTo(path));
  
  return btn;
}

/**
 * Creates the language switcher button.
 */
function createLanguageSwitcher(): HTMLDivElement {
  const currentLang = getCurrentLanguage();
  // Contenedor para el botón
  const container = createElement(
    'div',
    { className: 'relative' }
  ) as HTMLDivElement;
  
  // Botón principal
  const button = createElement(
    'button',
    {
      type: 'button',
      className: 'px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-700 transition-colors flex items-center gap-2',
      'data-key': 'changeLanguage'
    },
    null,
    createElement('span', {}, translations[currentLang].changeLanguage),
    createElement('span', {}, '🌐')
  ) as HTMLButtonElement;
  
  // Menú desplegable de idiomas (oculto por defecto)
  const dropdown = createElement(
    'div',
    {
      className: 'absolute top-full right-0 mt-1 hidden bg-gray-700 rounded-md shadow-lg min-w-[120px] z-10'
    }
  ) as HTMLDivElement;
  
  // Opciones de idioma
  const languages: { code: Language; name: string; flag: string }[] = [
    { code: 'en', name: 'English', flag: '🇬🇧' },
    { code: 'es', name: 'Español', flag: '🇪🇸' },
    { code: 'ca', name: 'Català', flag: '🏴󠁥󠁳󠁣󠁴󠁿' }
  ];
  
  languages.forEach(lang => {
    const option = createElement(
      'button',
      {
        type: 'button',
        className: `w-full text-left px-4 py-2 hover:bg-gray-600 transition-colors flex items-center gap-2 ${
          currentLang === lang.code ? 'bg-blue-500' : ''
        }`
      },
      null,
      createElement('span', {}, lang.flag),
      createElement('span', {}, lang.name)
    ) as HTMLButtonElement;

    option.onclick = () => changeLanguage(lang.code);

    dropdown.appendChild(option);
  });
  
  // Mostrar/ocultar dropdown
  button.addEventListener('click', (e) => {
    e.stopPropagation(); // Evita que se cierre inmediatamente
    const isHidden = dropdown.classList.contains('hidden');
    
    // Cierra otros dropdowns si los hay
    document.querySelectorAll('.language-dropdown').forEach(d => {
      if (d !== dropdown) d.classList.add('hidden');
    });
    
    // Toggle este dropdown
    dropdown.classList.toggle('hidden', !isHidden);
  });
  
  // Cerrar dropdown al hacer clic fuera
  document.addEventListener('click', (e) => {
    if (!container.contains(e.target as Node)) {
      dropdown.classList.add('hidden');
    }
  });
  
  container.appendChild(button);
  container.appendChild(dropdown);
  
  return container;
}

/**
 * Cambia el idioma y actualiza todos los botones.
 */
function changeLanguage(lang: Language): void {
  const currentLang = getCurrentLanguage();
  if (currentLang === lang) return;
  
  // Actualiza el idioma
  setCurrentLanguage(lang);
  
  // Actualiza todos los botones con data-key
  document.querySelectorAll('button[data-key]').forEach(btn => {
    const key = btn.getAttribute('data-key') as keyof Translations;
    if (key && translations[lang][key]) {
      btn.textContent = translations[lang][key];
      
      // Si es el botón de cambio de idioma, actualiza su texto también
      if (key === 'changeLanguage') {
        // El botón principal tiene hijos, necesitamos actualizar el span
        const span = btn.querySelector('span:first-child');
        if (span) {
          span.textContent = translations[lang].changeLanguage;
        }
      }
    }
  });
  
  // Guarda en localStorage
  try {
    localStorage.setItem('preferred-language', lang);
  } catch (e) {
    console.log('Error guardando idioma:', e);
  }
  
  console.log(`Idioma cambiado a: ${lang}`);
}

/**
 * Inicializa el idioma.
 */
export function initLanguage(): void {
  try {
    const saved = localStorage.getItem('preferred-language') as Language;
    if (saved && ['en', 'es', 'ca'].includes(saved)) {
      setCurrentLanguage(saved);
    }
  } catch (e) {
    console.log('Error cargando idioma:', e);
  }
}