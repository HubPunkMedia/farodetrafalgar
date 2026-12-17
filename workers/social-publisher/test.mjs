import assert from 'node:assert/strict';
import { parseItems, run } from './worker.js';

const realFetch = globalThis.fetch;
const NOW = Date.now();
const iso = (hoursAgo) => new Date(NOW - hoursAgo * 3600 * 1000).toUTCString();

const xml = `<?xml version="1.0"?><rss version="2.0"><channel>
<item><title>A &amp; B</title><description><![CDATA[Desc <reciente>]]></description><link>https://farodetrafalgar.com/vejer/a/</link><guid>https://farodetrafalgar.com/vejer/a/</guid><pubDate>${iso(2)}</pubDate><enclosure url="https://farodetrafalgar.com/images/a.jpg" length="123" type="image/jpeg"/><category>Vejer</category></item>
<item><title>C</title><description>D</description><link>/conil/c/</link><guid>https://farodetrafalgar.com/conil/c/</guid><pubDate>${iso(9)}</pubDate><category>Conil</category></item>
<item><title>Viejo</title><description>D</description><link>https://farodetrafalgar.com/barbate/viejo/</link><guid>https://farodetrafalgar.com/barbate/viejo/</guid><pubDate>${iso(50)}</pubDate></item>
</channel></rss>`;

function makeEnv() {
  const store = new Map();
  const calls = [];
  const env = {
    FB_PAGE_ID: '123',
    FB_PAGE_TOKEN: 'tok',
    SOCIAL_KV: {
      get: async (k) => store.get(k) ?? null,
      put: async (k, v) => void store.set(k, v),
    },
  };
  globalThis.fetch = async (url, opts) => {
    if (url === 'https://farodetrafalgar.com/rss.xml') return { ok: true, status: 200, text: async () => xml };
    if (url.startsWith('https://graph.facebook.com/v27.0/container1?')) {
      return { ok: true, status: 200, json: async () => ({ status_code: 'FINISHED' }) };
    }
    const body = JSON.parse(opts.body);
    calls.push({ url, body });
    if (url.endsWith('/123/feed')) {
      if (env.failGraph) return { ok: false, status: 400, json: async () => ({ error: { message: 'bad token' } }) };
      return { ok: true, status: 200, json: async () => ({ id: `fb_${calls.length}` }) };
    }
    if (url.endsWith('/ig1/media')) {
      if (env.failIg) return { ok: false, status: 400, json: async () => ({ error: { message: 'bad image' } }) };
      return { ok: true, status: 200, json: async () => ({ id: 'container1' }) };
    }
    if (url.endsWith('/ig1/media_publish')) {
      return { ok: true, status: 200, json: async () => ({ id: `ig_${calls.length}` }) };
    }
    throw new Error(`unexpected url ${url}`);
  };
  return { env, store, calls };
}

const items = parseItems(xml);
assert.equal(items.length, 3);
assert.equal(items[0].title, 'A & B');
assert.equal(items[0].description, 'Desc <reciente>');
assert.equal(items[0].image, 'https://farodetrafalgar.com/images/a.jpg');
assert.equal(items[0].category, 'Vejer');
assert.equal(items[1].link, 'https://farodetrafalgar.com/conil/c/', 'enlaces relativos se absolutizan');
console.log('PASS parse: entidades, CDATA, guid, enclosure, categoria y enlaces relativos');

{
  const { env, store, calls } = makeEnv();
  const r = await run(env, 'run');
  assert.equal(r.mode, 'auto-seed');
  assert.equal(calls.length, 0, 'first run must not post');
  assert.equal(r.seeded.length, 2);
  assert.ok(store.get('initialized'));
  console.log('PASS auto-seed: primera pasada no publica el historico');
}
{
  const { env, store, calls } = makeEnv();
  store.set('initialized', '1');
  const r = await run(env, 'run');
  assert.equal(r.posted.length, 2);
  assert.equal(r.skippedOld, 1);
  assert.equal(calls.length, 2);
  assert.equal(calls[0].url, 'https://graph.facebook.com/v27.0/123/feed');
  assert.equal(calls[0].body.link, 'https://farodetrafalgar.com/vejer/a/');
  assert.ok(calls[0].body.message.startsWith('A & B'));
  assert.equal(calls[0].body.access_token, 'tok');
  assert.ok(store.get('posted:https://farodetrafalgar.com/vejer/a/'));
  const r2 = await run(env, 'run');
  assert.equal(r2.posted.length, 0);
  assert.equal(r2.duplicates, 2);
  assert.equal(calls.length, 2, 'no duplicate posts on second cron');
  console.log('PASS run + dedupe: publica 2, ignora viejo, no duplica');
}
{
  const { env, store, calls } = makeEnv();
  store.set('initialized', '1');
  env.failGraph = true;
  const r = await run(env, 'run');
  assert.equal(r.posted.length, 0);
  assert.equal(r.errors.length, 2);
  assert.equal(calls.length, 2);
  assert.equal(store.get('posted:https://farodetrafalgar.com/vejer/a/'), undefined, 'failed post not marked');
  env.failGraph = false;
  const r2 = await run(env, 'run');
  assert.equal(r2.posted.length, 2, 'retry after failure');
  console.log('PASS fallos de Graph: registra error y reintenta en la siguiente pasada');
}
{
  const { env, store, calls } = makeEnv();
  store.set('initialized', '1');
  const r = await run(env, 'dry');
  assert.equal(r.posted.length, 2);
  assert.equal(calls.length, 0);
  assert.equal(store.size, 1);
  console.log('PASS dry-run: no llama a Graph ni escribe KV');
}
{
  const { env, calls } = makeEnv();
  delete env.FB_PAGE_TOKEN;
  const r = await run(env, 'run');
  assert.equal(r.errors[0].step, 'config');
  assert.equal(calls.length, 0);
  console.log('PASS config incompleta: aborta sin llamar a Graph');
}
{
  const { env } = makeEnv();
  globalThis.fetch = async () => ({ ok: false, status: 502 });
  const r = await run(env, 'run');
  assert.equal(r.errors[0].step, 'rss');
  console.log('PASS RSS caido: error registrado, sin crash');
}
{
  const { env, store, calls } = makeEnv();
  store.set('initialized', '1');
  env.IG_USER_ID = 'ig1';
  env.IG_TOKEN = 'igtok';
  const r = await run(env, 'run');
  assert.equal(r.posted.length, 2);
  assert.equal(r.igPosted.length, 1, 'solo el item con imagen va a Instagram');
  const media = calls.find((c) => c.url.endsWith('/ig1/media'));
  assert.equal(media.body.image_url, 'https://farodetrafalgar.com/images/a.jpg');
  assert.ok(media.body.caption.startsWith('A & B'));
  assert.ok(media.body.caption.includes('#FaroDeTrafalgar #Vejer'));
  assert.ok(calls.some((c) => c.url.endsWith('/ig1/media_publish') && c.body.creation_id === 'container1'));
  assert.ok(store.get('ig:posted:https://farodetrafalgar.com/vejer/a/'));
  const r2 = await run(env, 'run');
  assert.equal(r2.igPosted.length, 0);
  assert.equal(r2.duplicates, 2);
  console.log('PASS Instagram: container + publish, caption con hashtags, dedupe propio');
}
{
  const { env, store, calls } = makeEnv();
  store.set('initialized', '1');
  env.IG_USER_ID = 'ig1';
  env.IG_TOKEN = 'igtok';
  env.failIg = true;
  const r = await run(env, 'run');
  assert.equal(r.posted.length, 2, 'Facebook sigue publicando aunque Instagram falle');
  assert.equal(r.igPosted.length, 0);
  assert.equal(r.errors.filter((e) => e.step === 'instagram').length, 1);
  assert.equal(store.get('ig:posted:https://farodetrafalgar.com/vejer/a/'), undefined);
  env.failIg = false;
  const r2 = await run(env, 'run');
  assert.equal(r2.igPosted.length, 1, 'Instagram reintenta en la siguiente pasada');
  assert.equal(r2.posted.length, 0, 'Facebook no duplica');
  console.log('PASS fallos independientes: IG caido no bloquea FB y reintenta');
}
{
  const real = await (await realFetch('https://farodetrafalgar.com/rss.xml')).text();
  const items = parseItems(real);
  assert.ok(items.every((i) => i.guid.startsWith('https://farodetrafalgar.com/') && !Number.isNaN(i.pubDate.valueOf())));
  console.log(`PASS feed real de produccion: ${items.length} items parseados con guid y fecha`);
}
console.log('ALL TESTS PASSED');
