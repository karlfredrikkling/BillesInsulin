# Billes Insulin

Mobilanpassad GitHub Pages-sida med två dagliga kvittenser. Ingen historik visas eller skrivs till GitHub. Sidan visar enbart aktuellt datum i svensk tidszon.

**Driftsättningsstatus:** Gränssnittet är färdigt, men synkronisering kräver en driftsatt API-server. Sidan kan inte kvittera innan anslutningen är konfigurerad.

## Gemensam synkronisering

GitHub Pages är statisk hosting. Använd en Cloudflare Worker med D1:
1. Skapa en D1-databas och kör `schema.sql`.
2. Skapa en Worker med `worker.js` och bind D1-databasen som `DB`.
3. Sätt ett slumpmässigt, långt värde som serverhemligheten `SHARED_KEY`. Lägg aldrig nyckeln i repositoryt.
4. Ange Workerns HTTPS-adress i konstanten `API` i `index.html`.
5. Aktivera Pages i Settings → Pages → Deploy from a branch → main / (root).
6. Dela länken till Pages med fragmentet `#nyckel=<serverhemligheten>` direkt med behöriga. Länken fungerar utan användarkonton och fragmentet skickas inte i HTTP-URL:en. Vem som helst som får länken kan kvittera och se dagens status. Byt hemligheten om länken sprids.

Källkoden är offentlig men medicinsk status lagras inte där. Backend håller högst två poster och tar bort tidigare dags status vid första åtkomst nästa dag. Inga historiska kvittenser erbjuds; hosting- och databasleverantörens egna säkerhetskopior och tekniska loggar kan dock finnas. En atomisk databasskrivning förhindrar att en senare kvittens skriver över en redan registrerad kvittens samma dag.

Detta är ett kommunikationsstöd, inte ett validerat medicinskt journalsystem. Använd inte en utebliven kvittens som grund för att ge ytterligare insulin. Verifiera administrerad dos enligt ordinarie rutiner.
