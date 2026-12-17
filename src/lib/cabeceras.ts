import datos from '../data/cabeceras.json';
import { TEMAS, type Tema, type TemaId } from './temas';

export interface EventoCabecera {
  desde: string;
  hasta: string;
  tema: string;
  motivo: string;
}

interface CabecerasData {
  porDefecto: { tema: string };
  eventos: EventoCabecera[];
}

export interface CabeceraActiva {
  temaId: TemaId;
  tema: Tema;
  motivo?: string;
}

const MADRID = 'Europe/Madrid';

export function hoyISO(date: Date = new Date()): string {
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: MADRID,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const get = (tipo: string) => partes.find((p) => p.type === tipo)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

function resolverTema(id: string): TemaId {
  return Object.hasOwn(TEMAS, id) ? (id as TemaId) : 'estandar';
}

export function cabeceraActiva(date: Date = new Date()): CabeceraActiva {
  const data = datos as CabecerasData;
  const hoy = hoyISO(date);
  const evento = data.eventos.find((e) => hoy >= e.desde && hoy <= e.hasta);
  const temaId = resolverTema(evento?.tema ?? data.porDefecto.tema);
  return { temaId, tema: TEMAS[temaId], motivo: evento?.motivo };
}
