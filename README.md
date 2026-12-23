# 365 challenge

Samen met een vriend een berg van 365 treden beklimmen. Elke dag gaat er één geheime opdracht open. Je kiest easy, average of hard, stuurt bewijs en klimt omhoog.

## Online zetten

1. **Supabase** (hier staat de gedeelde stand): maak een gratis project op [supabase.com](https://supabase.com). Open **SQL Editor**, plak alles uit `supabase.sql` en klik op **Run**.
2. Zoek in Supabase de **Project URL** en de **publishable key** (of `anon` key) op en vul ze in `config.js` in. Deze twee mogen openbaar zijn. Gebruik nooit de `secret` of `service_role` key.
3. **GitHub Pages**: ga in deze repository naar **Settings > Pages**, kies **Deploy from a branch**, dan `main` en `/ (root)`.
4. Thomas opent de app in Safari en kiest **Thomas** en tikt op **Kopieer link voor Benjamin**. Benjamin opent die link in Safari en is dan meteen Benjamin. 
5. Kies daarna pas allebei **Deel > Zet op beginscherm**. Zo onthoudt het icoon wie je bent.

## Chat en meldingen

1. Plak `chat.sql` in de Supabase **SQL Editor** en klik op **Run**.
2. Maak in Supabase bij **Edge Functions** een functie met de naam `melding`, plak de code uit `supabase/functions/melding/index.ts` en klik op **Deploy**. Zet daarna bij de functie **Verify JWT** uit.
3. Open de app vanaf je beginscherm, ga naar **Chat** en tik op **Meldingen aanzetten**. Op een iPhone kan dat vanaf iOS 16.4.

4. Plak daarna ook `update-2.sql` in de **SQL Editor** en klik op **Run**. Die voegt de herinnering, de melding als de ander klaar is, foto's in de chat en reacties toe. Zet ook de nieuwste `index.ts` in de functie `Melding`.

5. **AI-keuring:** plak `update-3.sql` in de **SQL Editor** en klik op **Run**. Zet de nieuwste `index.ts` in de functie `Melding`. Zonder sleutel keurt je maatje je bewijs. Wil je een AI laten keuren, maak dan een gratis sleutel bij Google AI Studio en zet die in Supabase bij **Edge Functions > Secrets** als `GEMINI_API_KEY`. Daarna tellen punten pas als de AI je filmpje heeft goedgekeurd, of als je maatje het alsnog goedkeurt.

Voortgangsfoto's staan alleen op je eigen telefoon en worden nergens naartoe gestuurd.

Zolang `config.js` leeg is, werkt de app als proef op één toestel.

## Goed om te weten

- Er is maar een challenge met twee plekken. Zonder jullie link kan niemand meedoen of jullie stand zien. Met de link wel, dus deel hem niet. Link kwijt? De code staat in Supabase bij de tabel `rooms`.
- Foto's en filmpjes staan op een openbaar maar niet te raden webadres. Upload niets wat echt privé is.
- Nieuwe telefoon of app gewist? Open je eigen link. Je gaat verder waar je was. Bewaar de link dus.
- De namen staan in `config.js`.
- De opdrachten staan in `src/challenges.js`. In de app zijn toekomstige dagen op slot, maar wie deze code leest kan ze wel zien.

## Aanpassen

Na een wijziging in `src/`: `npm install` en daarna `npm run build`. Dat maakt `app.js` opnieuw.

3D met [three.js](https://threejs.org) (MIT).
