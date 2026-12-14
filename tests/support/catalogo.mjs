// Cuántas ciudades y países trae el catálogo publicado. Se cambia acá, en tests/support/catalogo.json, al terminar cada etapa (63 hasta la v58.8; Etapa 1: 113).
import { readFileSync } from 'node:fs';
export const CAT = JSON.parse(readFileSync(new URL('./catalogo.json', import.meta.url), 'utf8'));
