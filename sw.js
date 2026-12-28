// Opens from the saved copy at once, offline too; a newer copy is fetched behind it and shows on the next opening.
// This site also serves two other apps («الوعي الشخصي», «مساعد المعلم»): only caches named english- are ours. The first of them
// clears caches it does not know when it updates, so every opening online saves any missing file again.
const CACHE = 'english-v3'; // a changed recording, font or icon needs a new number
const ASSETS = ['./', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'fonts/andika-400.woff2', 'fonts/andika-700.woff2', 'fonts/aref-ruqaa-700.woff2', 'fonts/noto-naskh-arabic-400.woff2', 'fonts/noto-naskh-arabic-700.woff2'];
// the recordings: audio/<deck><place>.mp3, audio/w/<word>.mp3 for the words inside the sentences, and audio/s/<its words>.mp3 for the sentences of the stories; saved one by one so that a weak connection loses nothing
const AUDIO = Object.entries({greet: 5, intro: 5, be: 10, ask: 10, dont: 10, num: 10, polite: 10, help: 10, family: 10, days: 12, food: 10, shop: 10, road: 10, verbs: 10, health: 10, faith: 10, talk: 10}).flatMap(([d, n]) => Array.from({ length: n }, (_, i) => `audio/${d}${i}.mp3`))
  .concat('a again agree ali alone am ambulance an and arabia arabic are ask at bathroom believe better bigger bill busy but by call can card care cold created dammam day disagree do doctor does doesnt dont door easy english evening everything evidence excuse expensive explain far feel fine for friends from god good halal have he head help her here his home how hungry hurts i idea im in is islam it jeddah jesus just know language late learning left let like listening live looking lost love loves me mean means meet messenger mohannd morning mosque much muhammad muslim my name need nice no noise not of omar opinion pay pharmacy pork pray problem prophet question quran ready repeat respect right riyadh sara saudi say see she sick size slowly so sorry speak straight students submission take taxi teacher thank that the they think this time times to too true turn understand want we welcome what whats where why with word worship would you your youre'.split(' ').map((w) => `audio/w/${w}.mp3`))
  // the sentences of the stories
  .concat('good-evening my-name-is-omar im-from-jeddah im-a-teacher good-morning my-name-is-ali im-from-riyadh im-a-doctor this-is-my-brother his-name-is-omar he-is-a-teacher im-not-a-doctor this-is-my-sister her-name-is-sara she-is-not-a-teacher she-is-a-doctor she-is-not-from-riyadh she-is-from-jeddah is-he-your-brother no-he-is-not-my-brother he-is-my-friend his-name-is-ali is-she-a-doctor no-she-is-not-a-doctor she-loves-coffee she-doesnt-love-tea he-is-a-doctor is-he-from-jeddah no-he-is-from-riyadh im-from-dammam are-you-a-doctor no-im-not-a-doctor i-love-coffee do-you-love-coffee no-i-dont-love-coffee i-love-tea this-is-my-friend he-is-not-from-jeddah he-is-from-riyadh he-is-not-a-doctor he-loves-tea he-doesnt-love-coffee i-dont-love-tea are-you-a-teacher do-you-love-tea is-she-a-teacher no-she-is-not-a-teacher is-she-from-riyadh no-she-is-not-from-riyadh she-loves-coffee-but-she-doesnt-love-tea and-you-do-you-love-tea no-i-dont-love-tea my-name-is-ali-and-im-from-dammam he-doesnt-love-tea-but-he-loves-coffee she-is-not-a-doctor she-doesnt-love-coffee-but-she-loves-tea and-you-are-you-a-doctor my-name-is-omar-and-im-a-teacher no-im-not-a-teacher he-is-not-a-teacher is-he-from-riyadh no-he-is-not-from-riyadh he-is-from-jeddah and-you-do-you-love-coffee no-i-dont-love-coffee-but-i-love-tea im-from-dammam-and-i-speak-arabic he-loves-tea-but-he-doesnt-love-coffee she-doesnt-love-tea-but-she-loves-coffee he-is-not-from-dammam and-you-are-you-a-teacher are-you-from-riyadh'.split(' ').map((w) => `audio/s/${w}.mp3`));
const PAGE = new URL('./', self.location).href;
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS.map((a) => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('english-') && n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim()).then(refresh)));
let busy = null;
const refresh = () => busy || (busy = save().finally(() => { busy = null; }));
async function save() {
  const c = await caches.open(CACHE);
  const r = await fetch(PAGE, { cache: 'no-cache' }).catch(() => null);
  if (!r) return; // offline
  if (r.ok) await c.put(PAGE, r);
  const have = new Set((await c.keys()).map((q) => q.url));
  const left = [...ASSETS.slice(1), ...AUDIO].map((a) => new URL(a, PAGE).href).filter((u) => !have.has(u));
  // three at a time: the page's own requests must not wait behind hundreds of recordings
  await Promise.all([0, 1, 2].map(async () => { while (left.length) await c.add(new Request(left.shift(), { cache: 'no-cache' })).catch(() => {}); }));
}
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(PAGE)) return;
  if (e.request.mode === 'navigate') {
    e.respondWith(caches.open(CACHE).then((c) => c.match(PAGE)).then((r) => r || fetch(e.request)));
    e.waitUntil(refresh());
  } else e.respondWith(caches.open(CACHE).then((c) => c.match(e.request)).then((r) => r || fetch(e.request)));
});
