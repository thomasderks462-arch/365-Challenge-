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
// AI-keuring met Gemini. De sleutel staat als geheim GEMINI_API_KEY in Supabase, nooit in de app.
let modellen: string[] | null = null;
async function kiesModellen(key: string) {
  if (modellen) return modellen;
  const reserve = ["gemini-flash-latest", "gemini-2.5-flash"];
  try {
    const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=200", { headers: { "x-goog-api-key": key } });
    const j = await r.json();
    const ns = (j.models || []).filter((m: any) => (m.supportedGenerationMethods || []).includes("generateContent"))
      .map((m: any) => String(m.name).replace("models/", "")).filter((n: string) => /^gemini-\d+(\.\d+)?-flash$/.test(n))
      .sort((a: string, b: string) => parseFloat(b.slice(7)) - parseFloat(a.slice(7)));
    modellen = [...ns.slice(0, 2), ...reserve.filter((x) => !ns.includes(x))];
  } catch { modellen = reserve }
  return modellen;
}
async function keurMetAI(key: string, taak: string, duur: number, beelden: string[]) {
  const foto = beelden.length === 1 && !duur;
  const vraag = `Je bent de scheidsrechter in een fitness-challenge tussen twee vrienden. Je bent streng maar eerlijk.
De opdracht van vandaag was: "${taak}".
${foto ? "Hieronder staat de foto die als bewijs is gestuurd." : `Hieronder staan ${beelden.length} beelden uit het bewijsfilmpje, op volgorde. Het filmpje duurt ${duur} seconden, de beelden liggen ongeveer ${Math.max(1, Math.round(duur / beelden.length))} seconde uit elkaar.`}
Beoordeel of dit bewijs laat zien dat de opdracht echt is gedaan:
- Is het de juiste oefening en is er echt iemand bezig (geen filmpje van een scherm, geen nep)?
- Past de lengte bij de hoeveelheid? Een herhaling duurt minstens ongeveer 1 seconde, dus 70 push-ups horen minstens zo'n 60 seconden te duren. Een plank of wall sit van 168 seconden moet ongeveer zo lang in beeld zijn.
- Hardlopen, fietsen of wandelen over een afstand mag bewezen worden met een sport-app of horloge in beeld, als de afstand minstens de opdracht is.
- Opdrachten die je niet goed kunt filmen (lezen, schermtijd, slapen, iemand bellen) mogen bewezen worden met redelijk bewijs, zoals het boek met de bladzijden of het schermtijd-overzicht.
Keur af als het duidelijk niet klopt. Twijfel je echt, keur dan goed.
Antwoord alleen met JSON: {"goed": true of false, "reden": "een korte zin in het Nederlands, gericht aan de speler met je en jij", "geteld": het aantal herhalingen dat je ziet, of null}`;
  const delen = [{ text: vraag }, ...beelden.map((d) => ({ inline_data: { mime_type: "image/jpeg", data: d } }))];
  let laatste = "";
  for (const m of await kiesModellen(key)) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
        method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({ contents: [{ role: "user", parts: delen }], generationConfig: { responseMimeType: "application/json", temperature: 0.1 } }) });
      const j = await r.json();
      if (!r.ok) { laatste = `${m}: ${r.status} ${j?.error?.message || ""}`; continue }
      const tekst = (j.candidates?.[0]?.content?.parts || []).filter((p: any) => !p.thought).map((p: any) => p.text || "").join("");
      const o = JSON.parse(tekst.slice(tekst.indexOf("{"), tekst.lastIndexOf("}") + 1));
      return { goed: o.goed === true, reden: String(o.reden || (o.goed ? "Goedgekeurd." : "Afgekeurd.")).slice(0, 200), geteld: Number.isFinite(o.geteld) ? o.geteld : null };
    } catch (e) { laatste = `${m}: ${e}` }
  }
  console.error("AI-keuring mislukt", laatste);
  return null;
}
const meldKlaar = async (me: any, k: any, d: number, l: number) => {
  const [n] = await sql`insert into public.klaar_gemeld(player, dag) values (${me.id}, ${d}) on conflict do nothing returning dag`;
  if (!n) return 0;
  let sent = 0;
  for (const a of await sql`select id, days from public.players where room = ${me.room} and id <> ${me.id}`)
    sent += await zend(a.id, k, { title: `${me.name} heeft dag ${d} gedaan`, body: `Op ${["easy", "average", "hard"][l - 1]}. ${gedaan(a.days, d) ? "Jullie zijn allebei klaar!" : "Jij nog niet 👀"}`, tag: `klaar-${d}`, naar: "vandaag" });
  return sent;
};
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
      return json({ sent: await meldKlaar(me, k, d, l) });
    }

    // Bewijs laten keuren door de AI.
    if (b.doe === "keur") {
      // Zonder GEMINI_API_KEY keurt je maatje het bewijs. Met de sleutel keurt eerst de AI.
      const key = Deno.env.get("GEMINI_API_KEY");
      const [t] = await sql`select (now() at time zone 'Europe/Amsterdam')::date - start + 1 as dag from public.rooms where code = ${me.room}`;
      const d = Number(b.dag), l = Number(b.l);
      if (!(d === t.dag || d === t.dag - 1) || d < 1 || d > 365 || ![1, 2, 3].includes(l)) return json({ error: "Deze dag kun je nu niet laten keuren." }, 400);
      if (gedaan(me.days, d)) return json({ error: "Deze dag is al goedgekeurd." }, 400);
      const beelden = (Array.isArray(b.frames) ? b.frames : []).filter((f: unknown) => typeof f === "string" && f.length < 150000 && /^[A-Za-z0-9+/=]+$/.test(f)).slice(0, 180);
      const duur = Math.max(0, Math.min(3600, Math.round(Number(b.duur) || 0)));
      if (!beelden.length || (duur && beelden.length < 3)) return json({ error: "Er staat te weinig in je bewijs. Film het nog eens." }, 400);
      const bewijs = typeof b.bewijs === "string" && new RegExp(`^${me.room}/[0-9a-f-]{36}\\.(mp4|mov|webm|jpg)$`).test(b.bewijs) ? b.bewijs : null;
      const [{ n }] = await sql`select count(*)::int as n from public.keuringen where player = ${me.id} and at > now() - interval '1 day'`;
      if (n >= 12) return json({ error: "Je hebt vandaag al vaak laten keuren. Vraag je maatje om het goed te keuren." }, 429);
      await sql`insert into public.keuringen(player) values (${me.id})`;
      const taak = String(b.taak || "").slice(0, 300);
      const basis = { a: bewijs, v: !!bewijs && !bewijs.endsWith(".jpg"), t: Date.now() };
      if (!key) {
        if (!bewijs) return json({ error: "Je bewijs is niet goed geupload. Probeer het nog eens." }, 400);
        await sql`update public.players set days = days || ${sql.json({ [d]: { ...basis, p: l, wacht: true } })} where id = ${me.id}`;
        for (const a of await sql`select id from public.players where room = ${me.room} and id <> ${me.id}`)
          await zend(a.id, k, { title: `Keur ${me.name} zijn dag ${d}`, body: `Op ${["easy", "average", "hard"][l - 1]}: ${taak}. Bekijk het bewijs en keur het goed.`, tag: `keur-${d}`, naar: "vandaag" });
        return json({ goed: false, wacht: true, reden: "Je bewijs is verstuurd. Je maatje moet het nog goedkeuren." });
      }
      const o = await keurMetAI(key, taak, duur, beelden);
      if (o?.goed) {
        await sql`update public.players set days = days || ${sql.json({ [d]: { ...basis, l, ok: "ai", r: o.reden } })} where id = ${me.id}`;
        await meldKlaar(me, k, d, l);
      } else {
        const reden = o ? o.reden : "De AI kon je bewijs nu niet bekijken.";
        await sql`update public.players set days = days || ${sql.json({ [d]: { ...basis, p: l, af: reden } })} where id = ${me.id}`;
        for (const a of await sql`select id from public.players where room = ${me.room} and id <> ${me.id}`)
          await zend(a.id, k, { title: `Keur ${me.name} zijn dag ${d}`, body: `De AI keurde het af: ${reden} Kijk zelf of het klopt.`, tag: `keur-${d}`, naar: "vandaag" });
      }
      return json({ goed: !!o?.goed, reden: o ? o.reden : "De AI kon je bewijs nu niet bekijken. Je maatje kan het goedkeuren.", geteld: o?.geteld ?? null });
    }

    // Je maatje keurt een afgekeurde dag alsnog goed.
    if (b.doe === "maat") {
      const d = Number(b.dag);
      const [o] = await sql`select id, name, days from public.players where id::text = ${String(b.voor)} and room = ${me.room} and id <> ${me.id}`;
      const x = o?.days?.[d];
      if (!o || !x?.p || gedaan(o.days, d)) return json({ error: "Er is hier niets om goed te keuren." }, 400);
      const [t] = await sql`select (now() at time zone 'Europe/Amsterdam')::date - start + 1 as dag from public.rooms where code = ${me.room}`;
      if (d < t.dag - 2) return json({ error: "Deze dag is te lang geleden." }, 400);
      const { p, af, wacht, ...rest } = x;
      await sql`update public.players set days = days || ${sql.json({ [d]: { ...rest, l: p, ok: "maat", door: me.name } })} where id = ${o.id}`;
      await zend(o.id, k, { title: `${me.name} keurde dag ${d} goed`, body: "Je punten tellen. Lekker bezig!", tag: `maat-${d}`, naar: "vandaag" });
      return json({ ok: true });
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
