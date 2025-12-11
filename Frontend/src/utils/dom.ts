/**
 * Creates an element with optional attributes, text, and children.
 */
export function createElement(
  tag: string,
  attrs: Record<string, string | boolean | number | (() => void)> = {},
  text?: string | null,
  ...children: (HTMLElement | null | undefined)[]
): HTMLElement {
  const el = document.createElement(tag);
  
  for (const [key, value] of Object.entries(attrs)) {
    if (key === 'className') {
      el.className = String(value);
    } else if (key.startsWith('on') && typeof value === 'function') {
      // Manejar eventos
      (el as any)[key] = value;
    } else if (typeof value === 'boolean') {
      // Atributos booleanos como required, disabled, etc.
      if (value) {
        el.setAttribute(key, '');
      }
    } else if (value !== undefined && value !== null) {
      // Convertir cualquier otro valor a string
      el.setAttribute(key, String(value));
    }
  }
  
  if (text) el.textContent = text;
  
  for (const child of children) {
    if (child) el.appendChild(child);
  }
  
  return el;
}
/**
 * Clears all children of a parent element.
 */
export function clearElement(parent: HTMLElement): void {
  parent.innerHTML = '';
}