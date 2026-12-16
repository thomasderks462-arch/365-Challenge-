// Stuurt een melding naar de telefoon van de andere speler als er een chatbericht is.
// Supabase > Edge Functions: naam "melding", en zet "Verify JWT" uit (de functie controleert zelf wie je bent).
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

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST" }, 405);
  try {
    const b = await req.json();
    const [me] = await sql`select id, room, name from public.players where id::text = ${String(b.id)} and secret::text = ${String(b.secret)}`;
    if (!me) return json({ error: "Speler niet gevonden" }, 403);
    const k = await keys();
    if (b.doe === "sleutel") return json({ key: k.pub });
    // Elk bericht geeft maar een keer een melding, en alleen als het van jou is.
    const [m] = await sql`update public.messages set pushed = true where id = ${Number(b.msg)} and player = ${me.id} and not pushed returning id, body`;
    if (!m) return json({ sent: 0 });
    const subs = await sql`select s.* from public.push_subs s join public.players p on p.id = s.player where p.room = ${me.room} and p.id <> ${me.id}`;
    const text = JSON.stringify({ title: me.name, body: m.body.length > 160 ? m.body.slice(0, 157) + "..." : m.body, id: Number(m.id) });
    let sent = 0;
    await Promise.all(subs.filter((s) => ok(s.endpoint)).map(async (s) => {
      try {
        const r = webpush.generateRequestDetails({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, text,
          { vapidDetails: { subject: "https://thomasderks462-arch.github.io/365-Challenge-/", publicKey: k.pub, privateKey: k.priv }, TTL: 86400, urgency: "high" });
        const { "Content-Length": _, ...headers } = r.headers;
        const x = await fetch(r.endpoint, { method: "POST", headers, body: r.body });
        if (x.ok) sent++;
        else if (x.status === 404 || x.status === 410) await sql`delete from public.push_subs where endpoint = ${s.endpoint}`;
        else console.error("melding geweigerd", x.status, await x.text());
      } catch (e) { console.error("melding mislukt", e) }
    }));
    return json({ sent });
  } catch (e) { console.error(e); return json({ error: "Er ging iets mis" }, 500) }
});
