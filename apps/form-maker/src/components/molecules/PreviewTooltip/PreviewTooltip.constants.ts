// El icono es de 13 px; el ::before invisible lleva el area que se toca a 25 px (WCAG 2.5.8 pide 24)
// sin mover la etiqueta de al lado.
export const TRIGGER_CLASSES: string =
  "relative flex items-center text-fg-subtle before:absolute before:-inset-1.5 before:content-[''] hover:cursor-pointer hover:text-brand-fg"
