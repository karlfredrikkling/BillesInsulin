# Billes Insulin

Mobilanpassad GitHub Pages-sida med två dagliga kvittenser och kalender. Tidigare dagar visas i svensk tidszon. Framtida dagar kan visas men inte kvitteras.

**Driftsättningsstatus:** D1-databasen är skapad i EU och Worker-servern är driftsatt. Åtkomstnyckeln behöver konfigureras innan sidan kan användas, därefter måste anslutningen verifieras.

## Gemensam synkronisering

GitHub Pages är statisk hosting. Använd en Cloudflare Worker med D1:
1. Skapa en D1-databas och kör `schema.sql`.
2. Skapa en Worker med `worker.js` och bind D1-databasen som `DB`.
3. Sätt ett slumpmässigt, långt värde som serverhemligheten `SHARED_KEY`. Lägg aldrig nyckeln i repositoryt.
4. Workerns HTTPS-adress är inställd i konstanten `API` i `index.html`.
5. GitHub Pages publicerar från main / (root).
6. Dela länken till Pages med fragmentet `#nyckel=<serverhemligheten>` direkt med behöriga. Länken fungerar utan användarkonton och fragmentet skickas inte i HTTP-URL:en. Vem som helst som får länken kan kvittera, ångra och se historik. Byt hemligheten om länken sprids.

Källkoden är offentlig men medicinsk status lagras inte där. Backend håller två aktuella kvittensenheter per valfritt datum, inklusive vem som kvitterade och registreringstid. Kryss ångrar den valda kvittensen med en tydlig statusmarkering, inte den faktiskt givna dosen. En villkorad databasskrivning förhindrar att gamla eller samtidiga ändringar skriver över en nyare status. Registrering för tidigare datum visas med faktiskt registreringsdatum.

Detta är ett kommunikationsstöd, inte ett validerat medicinskt journalsystem. Använd inte en utebliven eller ångrad kvittens som grund för att ge ytterligare insulin. Verifiera administrerad dos enligt ordinarie rutiner.
