// translations.ts
export type Language = 'en' | 'es' | 'ca';

export interface Translations {
  home: string;
  oneVsOne: string;
  twoVsTwo: string;
  multiplayer: string;
  tournament: string;
  changeLanguage: string;
}

export const translations: Record<Language, Translations> = {
  en: {
    home: 'Home',
    oneVsOne: '1 vs 1',
    twoVsTwo: '2 vs 2',
    multiplayer: 'Multiplayer',
    tournament: 'Tournament',
    changeLanguage: 'Change Language'
  },
  es: {
    home: 'Inicio',
    oneVsOne: '1 vs 1',
    twoVsTwo: '2 vs 2',
    multiplayer: 'Multijugador',
    tournament: 'Torneo',
    changeLanguage: 'Cambiar Idioma'
  },
  ca: {
    home: 'Inici',
    oneVsOne: '1 vs 1',
    twoVsTwo: '2 vs 2',
    multiplayer: 'Multijugador',
    tournament: 'Torneig',
    changeLanguage: 'Canviar Idioma'
  }
};

// Usamos un objeto para poder cambiar el valor
const languageState = {
  current: 'ca' as Language
};

// Getter y setter para acceder al idioma actual
export function getCurrentLanguage(): Language {
  return languageState.current;
}

export function setCurrentLanguage(lang: Language): void {
  languageState.current = lang;
}

// Para compatibilidad con código existente
export let currentLanguage = languageState.current;