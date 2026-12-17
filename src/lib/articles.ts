import { getCollection, type CollectionEntry } from 'astro:content';
import { UI, type Section } from '../ui';

export type Article = CollectionEntry<'articles'>;

const MADRID = 'Europe/Madrid';

export function slugOf(article: Article): string {
  return article.id;
}

export function articlePath(article: Article): string {
  return `/${article.data.seccion}/${slugOf(article)}/`;
}

export function sectionPath(seccion: Section): string {
  return `/${seccion}/`;
}

export async function publishedArticles(): Promise<Article[]> {
  const all = await getCollection('articles', ({ data }) => !data.draft);
  return all.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export function readingMinutes(article: { body?: string }): number {
  return Math.max(1, Math.round((article.body ?? '').split(/\s+/).filter(Boolean).length / 200));
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: MADRID,
  }).format(date);
}

export function formatTime(date: Date): string {
  return new Intl.DateTimeFormat('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: MADRID,
  }).format(date);
}

export function edicionTexto(date: Date): string {
  const hour = Number(
    new Intl.DateTimeFormat('es-ES', { hour: '2-digit', hour12: false, timeZone: MADRID }).format(date),
  );
  return hour < 14 ? UI.edicionManana : UI.edicionTarde;
}
