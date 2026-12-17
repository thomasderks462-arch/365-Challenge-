// Stuurt meldingen: chatbericht, dag klaar en de herinnering in de avond.
// Supabase > Edge Functions: naam "Melding", en zet "Verify JWT" uit (de functie controleert zelf wie je bent).
import webpush from "npm:web-push@3.6.7";
import postgres from "npm:postgres@3.4.5";

const sql = postgres(Deno.env.get("SUPABASE_DB_URL")!, { prepare: false, max: 1 });
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, apikey, authorization", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (x: unknown, status = 200) => new Response(JSON.stringify(x), { status, headers: { ...cors, "Content-Type": "application/json" } });
// Alleen echte meldingendiensten: Apple, Google, Mozilla en Microsoft.
const ok = (u: string) => { try { const x = new URL(u); return x.protocol === "https:" && /(^|\.)(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/.test(x.hostname) } catch { return false } };

// De sleutels worden een keer gemaakt en blijven in de database, waar de app niet bij kan.
async function keys() {
  let [k] = await sql`select pub, priv from public.push_keys where id = 1`;
  if (!k) {
    const n = webpush.generateVAPIDKeys();
    await sql`insert into public.push_keys(id, pub, priv) values (1, ${n.publicKey}, ${n.privateKey}) on conflict do nothing`;
    [k] = await sql`select pub, priv from public.push_keys where id = 1`;
  }
  return k;
}

// Stuurt een melding naar alle telefoons van een speler.
async function zend(speler: string, k: { pub: string; priv: string }, inhoud: Record<string, unknown>) {
  const subs = await sql`select * from public.push_subs where player = ${speler}`;
  let sent = 0;
  await Promise.all(subs.filter((s) => ok(s.endpoint)).map(async (s) => {
    try {
      const r = webpush.generateRequestDetails({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(inhoud),
        { vapidDetails: { subject: "https://thomasderks462-arch.github.io/365-Challenge-/", publicKey: k.pub, privateKey: k.priv }, TTL: 14400, urgency: "high" });
      const { "Content-Length": _, ...headers } = r.headers;
      const x = await fetch(r.endpoint, { method: "POST", headers, body: r.body });
      if (x.ok) sent++;
      else if (x.status === 404 || x.status === 410) await sql`delete from public.push_subs where endpoint = ${s.endpoint}`;
      else console.error("melding geweigerd", x.status, await x.text());
    } catch (e) { console.error("melding mislukt", e) }
  }));
  return sent;
}
const gedaan = (days: Record<string, { l?: number }>, d: number) => [1, 2, 3].includes(days?.[d]?.l as number) ? days[d].l as number : 0;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST", v: 2 }, 405);
  try {
    const b = await req.json();

    // De klok in de database vraagt om de herinneringen van vandaag.
    if (b.doe === "herinner") {
      const [c] = await sql`select 1 from public.cron_sleutel where s::text = ${String(b.s)}`;
      if (!c) return json({ error: "Geen toegang" }, 403);
      const k = await keys();
      let sent = 0;
      for (const o of await sql`select * from public.herinner_nu()`) {
        const [a] = await sql`select a.name, a.days from public.players a join public.players p on p.room = a.room and p.id <> a.id where p.id = ${o.player} limit 1`;
        sent += await zend(o.player, k, { title: `Dag ${o.dag} staat nog open`, body: a && gedaan(a.days, o.dag) ? `${a.name} is al klaar. Laat hem niet winnen!` : "Je hebt nog tot middernacht. Houd je streak vast!", tag: "herinner", naar: "vandaag" });
      }
      return json({ sent });
    }

    const [me] = await sql`select id, room, name, days from public.players where id::text = ${String(b.id)} and secret::text = ${String(b.secret)}`;
    if (!me) return json({ error: "Speler niet gevonden" }, 403);
    const k = await keys();
    if (b.doe === "sleutel") return json({ key: k.pub, v: 2 });
    if (b.doe === "test") return json({ sent: await zend(me.id, k, { title: "365 challenge", body: "Je meldingen werken. Locked in maatje!", tag: "test", naar: "vandaag" }) });

    // Dag afgevinkt: de ander krijgt het een keer per dag te horen.
    if (b.doe === "klaar") {
      const [t] = await sql`select (now() at time zone 'Europe/Amsterdam')::date - start + 1 as dag from public.rooms where code = ${me.room}`;
      const d = Number(b.dag), l = gedaan(me.days, d);
      if (!l || !(d === t.dag || d === t.dag - 1)) return json({ sent: 0 });
      const [n] = await sql`insert into public.klaar_gemeld(player, dag) values (${me.id}, ${d}) on conflict do nothing returning dag`;
      if (!n) return json({ sent: 0 });
      let sent = 0;
      for (const a of await sql`select id, days from public.players where room = ${me.room} and id <> ${me.id}`)
        sent += await zend(a.id, k, { title: `${me.name} heeft dag ${d} gedaan`, body: `Op ${["easy", "average", "hard"][l - 1]}. ${gedaan(a.days, d) ? "Jullie zijn allebei klaar!" : "Jij nog niet 👀"}`, tag: `klaar-${d}`, naar: "vandaag" });
      return json({ sent });
    }

    // Chatbericht: elk bericht geeft maar een keer een melding, en alleen als het van jou is.
    const id = Number(b.msg);
    if (!Number.isInteger(id)) return json({ error: "Onbekend" }, 400);
    const [m] = await sql`update public.messages set pushed = true where id = ${id} and player = ${me.id} and not pushed returning id, body, img`;
    if (!m) return json({ sent: 0 });
    const tekst = (m.img ? "📷 " : "") + (m.body || "Foto");
    let sent = 0;
    for (const a of await sql`select id from public.players where room = ${me.room} and id <> ${me.id}`)
      sent += await zend(a.id, k, { title: me.name, body: tekst.length > 160 ? tekst.slice(0, 157) + "..." : tekst, id: Number(m.id), tag: `chat-${m.id}`, naar: "chat" });
    return json({ sent });
  } catch (e) { console.error(e); return json({ error: "Er ging iets mis" }, 500) }
});
