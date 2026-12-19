// Panel de tiempo y mar de La Janda. Datos de Open-Meteo: sin clave, con CORS abierto y
// actualizados en cada visita, así que el sitio sigue siendo estático.

export const PUNTO = { nombre: 'Barbate', lat: 36.192, lon: -5.923 } as const;

const HORAS = 8;

// Open-Meteo adelanta las pleamares unos 27 min y las bajamares unos 33 min respecto a la tabla
// publicada de Barbate, y da las alturas 1,76 m por debajo del cero del puerto. Con este ajuste el
// error medido sobre 35 extremos de diciembre de 2026 es de 2 min de mediana (7 min máximo) y 0,12 m.
const AJUSTE_MIN = { P: 27.1, B: 32.9 } as const;
const AJUSTE_CURVA_MIN = 30;
const AJUSTE_ALTURA = 1.758;

export type TipoExtremo = 'P' | 'B';

export interface Hora {
  ms: number;
  hora: string;
  temp: number;
  sensacion: number;
  lluvia: number;
  cielo: string;
  viento: number;
  racha: number;
  direccion: number;
}

export interface Extremo {
  ms: number;
  hora: string;
  dia: string;
  tipo: TipoExtremo;
  altura: number;
}

export interface Panel {
  horas: Hora[];
  extremos: Extremo[];
  curva: { ms: number; h: number }[];
  oleaje: { altura: number; periodo: number; direccion: number };
  rango: number;
  claseMarea: string;
  sol: { amanecer: string; ocaso: string };
  generado: number;
}

const CIELOS: Record<number, string> = {
  0: 'Despejado',
  1: 'Despejado',
  2: 'Parcialmente nuboso',
  3: 'Nuboso',
  45: 'Niebla',
  48: 'Niebla',
  51: 'Llovizna',
  53: 'Llovizna',
  55: 'Llovizna',
  56: 'Llovizna helada',
  57: 'Llovizna helada',
  61: 'Lluvia',
  63: 'Lluvia',
  65: 'Lluvia fuerte',
  66: 'Lluvia helada',
  67: 'Lluvia helada',
  71: 'Nieve',
  73: 'Nieve',
  75: 'Nieve',
  77: 'Nieve',
  80: 'Chubascos',
  81: 'Chubascos',
  82: 'Chubascos fuertes',
  85: 'Chubascos de nieve',
  86: 'Chubascos de nieve',
  95: 'Tormenta',
  96: 'Tormenta con granizo',
  99: 'Tormenta con granizo',
};

export const cielo = (codigo: number) => CIELOS[codigo] ?? 'Variable';

export const cardinal = (grados: number) =>
  ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'][Math.round((((grados % 360) + 360) % 360) / 45) % 8];

export const numero = (valor: number, decimales = 1) =>
  valor.toLocaleString('es-ES', { minimumFractionDigits: decimales, maximumFractionDigits: decimales });

interface Respuesta {
  utc_offset_seconds: number;
  hourly: Record<string, (number | null)[] | string[]>;
  daily?: Record<string, string[]>;
}

// Las horas vienen en reloj peninsular sin desplazamiento; se reconstruye el instante real.
const aMs = (texto: string, offset: number) => Date.parse(`${texto}:00Z`) - offset * 1000;
const aReloj = (ms: number, offset: number) => new Date(ms + offset * 1000).toISOString();
const hhmm = (ms: number, offset: number) => aReloj(ms, offset).slice(11, 16);

async function pedir(url: string): Promise<Respuesta> {
  const respuesta = await fetch(url);
  if (!respuesta.ok) throw new Error(`Open-Meteo respondió ${respuesta.status}`);
  return respuesta.json();
}

const urlTiempo = () =>
  `https://api.open-meteo.com/v1/forecast?latitude=${PUNTO.lat}&longitude=${PUNTO.lon}` +
  '&hourly=temperature_2m,apparent_temperature,precipitation_probability,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m' +
  '&daily=sunrise,sunset&forecast_days=3&timezone=Europe%2FMadrid';

const urlMar = () =>
  `https://marine-api.open-meteo.com/v1/marine?latitude=${PUNTO.lat}&longitude=${PUNTO.lon}` +
  '&hourly=wave_height,wave_period,wave_direction,sea_level_height_msl' +
  '&forecast_days=10&timezone=Europe%2FMadrid';

const numeroONulo = (valor: unknown) => (typeof valor === 'number' && Number.isFinite(valor) ? valor : null);

function etiquetaDia(ms: number, offset: number, ahora: number) {
  const dia = (m: number) => aReloj(m, offset).slice(0, 10);
  const hoy = dia(ahora);
  const manana = dia(ahora + 86400000);
  const fecha = dia(ms);
  if (fecha === hoy) return 'hoy';
  if (fecha === manana) return 'mañana';
  return new Intl.DateTimeFormat('es-ES', { weekday: 'short', timeZone: 'UTC' })
    .format(new Date(ms + offset * 1000))
    .replace('.', '');
}

export async function cargarPanel(): Promise<Panel> {
  const [tiempo, mar] = await Promise.all([pedir(urlTiempo()), pedir(urlMar())]);
  const offset = tiempo.utc_offset_seconds;
  const ahora = Date.now();

  const tHoras = tiempo.hourly.time as string[];
  const tMs = tHoras.map((t) => aMs(t, offset));
  const indiceAhora = Math.max(0, tMs.findLastIndex((ms) => ms <= ahora));

  const horas: Hora[] = [];
  for (let i = indiceAhora; i < Math.min(tMs.length, indiceAhora + HORAS); i++) {
    horas.push({
      ms: tMs[i],
      hora: hhmm(tMs[i], offset),
      temp: numeroONulo((tiempo.hourly.temperature_2m as (number | null)[])[i]) ?? NaN,
      sensacion: numeroONulo((tiempo.hourly.apparent_temperature as (number | null)[])[i]) ?? NaN,
      lluvia: numeroONulo((tiempo.hourly.precipitation_probability as (number | null)[])[i]) ?? 0,
      cielo: cielo(numeroONulo((tiempo.hourly.weather_code as (number | null)[])[i]) ?? -1),
      viento: numeroONulo((tiempo.hourly.wind_speed_10m as (number | null)[])[i]) ?? NaN,
      racha: numeroONulo((tiempo.hourly.wind_gusts_10m as (number | null)[])[i]) ?? NaN,
      direccion: numeroONulo((tiempo.hourly.wind_direction_10m as (number | null)[])[i]) ?? 0,
    });
  }

  const mOffset = mar.utc_offset_seconds;
  const mHoras = mar.hourly.time as string[];
  const mMs = mHoras.map((t) => aMs(t, mOffset));
  const nivel = mar.hourly.sea_level_height_msl as (number | null)[];

  const crudos: { ms: number; h: number; tipo: TipoExtremo }[] = [];
  for (let i = 1; i < nivel.length - 1; i++) {
    const a = numeroONulo(nivel[i - 1]);
    const b = numeroONulo(nivel[i]);
    const c = numeroONulo(nivel[i + 1]);
    if (a === null || b === null || c === null) continue;
    const esMax = b > a && b >= c;
    const esMin = b < a && b <= c;
    if (!esMax && !esMin) continue;
    const d = (a - c) / (2 * (a - 2 * b + c));
    crudos.push({ ms: mMs[i] + d * 3600000, h: b - 0.25 * (a - c) * d, tipo: esMax ? 'P' : 'B' });
  }

  const calibrados = crudos.map((e) => ({
    ms: e.ms + AJUSTE_MIN[e.tipo] * 60000,
    altura: e.h + AJUSTE_ALTURA,
    tipo: e.tipo,
  }));

  const en24 = calibrados.filter((e) => e.ms <= ahora + 86400000);
  const pleamares = en24.filter((e) => e.tipo === 'P').map((e) => e.altura);
  const bajamares = en24.filter((e) => e.tipo === 'B').map((e) => e.altura);
  const rango = pleamares.length && bajamares.length ? Math.max(...pleamares) - Math.min(...bajamares) : 0;
  const claseMarea = rango >= 1.9 ? 'viva' : rango >= 1.4 ? 'media' : 'muerta';

  const extremos: Extremo[] = calibrados
    .filter((e) => e.ms > ahora)
    .slice(0, 4)
    .map((e) => ({
      ms: e.ms,
      hora: hhmm(e.ms, mOffset),
      dia: etiquetaDia(e.ms, mOffset, ahora),
      tipo: e.tipo,
      altura: e.altura,
    }));

  const indiceMar = Math.max(0, mMs.findLastIndex((ms) => ms <= ahora));
  const curva: { ms: number; h: number }[] = [];
  for (let i = indiceMar; i < Math.min(mMs.length, indiceMar + 37); i++) {
    const h = numeroONulo(nivel[i]);
    if (h === null) continue;
    curva.push({ ms: mMs[i] + AJUSTE_CURVA_MIN * 60000, h: h + AJUSTE_ALTURA });
  }

  const oleaje = { altura: NaN, periodo: NaN, direccion: 0 };
  for (let i = indiceMar; i < Math.min(mMs.length, indiceMar + 7); i++) {
    const altura = numeroONulo((mar.hourly.wave_height as (number | null)[])[i]);
    if (altura === null) continue;
    oleaje.altura = altura;
    oleaje.periodo = numeroONulo((mar.hourly.wave_period as (number | null)[])[i]) ?? NaN;
    oleaje.direccion = numeroONulo((mar.hourly.wave_direction as (number | null)[])[i]) ?? 0;
    break;
  }

  const dias = (tiempo.daily?.time as string[]) ?? [];
  const amaneceres = (tiempo.daily?.sunrise as string[]) ?? [];
  const ocasos = (tiempo.daily?.sunset as string[]) ?? [];
  let sol = { amanecer: '--:--', ocaso: '--:--' };
  for (let i = 0; i < dias.length; i++) {
    if (!amaneceres[i] || !ocasos[i]) continue;
    if (aMs(ocasos[i], offset) > ahora || i === dias.length - 1) {
      sol = { amanecer: amaneceres[i].slice(11, 16), ocaso: ocasos[i].slice(11, 16) };
      break;
    }
  }

  return { horas, extremos, curva, oleaje, rango, claseMarea, sol, generado: Date.now() };
}
