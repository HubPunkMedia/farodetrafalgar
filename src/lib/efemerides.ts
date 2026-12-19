import datos from '../data/efemerides.json';
import { UI, type Section } from '../ui';

export interface Fuente {
  titulo: string;
  url: string;
}

export interface Efemeride {
  dia: number;
  mes: number;
  anio: number;
  titulo: string;
  texto: string;
  ambito: 'janda' | 'provincia';
  seccion: Section | null;
  fuentes: Fuente[];
}

export const MESES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
] as const;

const MADRID = 'Europe/Madrid';

const entradas = (datos as { entradas: Efemeride[] }).entradas;

export function efemerides(): Efemeride[] {
  return [...entradas].sort((a, b) => a.mes - b.mes || a.dia - b.dia || a.anio - b.anio);
}

export function porMes(): { mes: number; nombre: string; entradas: Efemeride[] }[] {
  const todas = efemerides();
  return MESES.map((nombre, indice) => ({
    mes: indice + 1,
    nombre,
    entradas: todas.filter((e) => e.mes === indice + 1),
  })).filter((grupo) => grupo.entradas.length > 0);
}

export function hoy(date: Date = new Date()): { dia: number; mes: number } {
  const partes = new Intl.DateTimeFormat('en-GB', {
    timeZone: MADRID,
    day: 'numeric',
    month: 'numeric',
  }).formatToParts(date);
  const valor = (tipo: string) => Number(partes.find((p) => p.type === tipo)?.value ?? 1);
  return { dia: valor('day'), mes: valor('month') };
}

export function deHoy(date: Date = new Date()): Efemeride[] {
  const { dia, mes } = hoy(date);
  return efemerides().filter((e) => e.dia === dia && e.mes === mes);
}

export function proximas(date: Date = new Date(), limite = 3): Efemeride[] {
  const { dia, mes } = hoy(date);
  const clave = mes * 100 + dia;
  const ordenadas = efemerides();
  return [...ordenadas.filter((e) => e.mes * 100 + e.dia > clave), ...ordenadas].slice(0, limite);
}

export function fechaTexto(entrada: Efemeride): string {
  return `${entrada.dia} de ${MESES[entrada.mes - 1]} de ${entrada.anio}`;
}

export function fechaISO(entrada: Efemeride): string {
  const dos = (valor: number) => String(valor).padStart(2, '0');
  return `${String(entrada.anio).padStart(4, '0')}-${dos(entrada.mes)}-${dos(entrada.dia)}`;
}

export function lugarTexto(entrada: Efemeride): string {
  return entrada.seccion ? UI.sections[entrada.seccion] : UI.ephemeridesProvince;
}
