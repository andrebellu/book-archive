# Archivio

Archivio personale di libri, serie TV e anime. SvelteKit + MySQL (sul NAS, raggiunto via Tailscale).

## Avvio

```sh
npm install
cp .env.example .env   # e compila i valori
npm run build
npm start              # http://localhost:3000 (PORT=xxxx per cambiare porta)
```

Per l'uso quotidiano usa **la build** (`npm run build && npm start`), non `npm run dev`:
in dev Vite serve centinaia di moduli non impacchettati, e attraverso Tailscale è lentissimo.

## Prestazioni

- Il DB è remoto: aprire una connessione costa ~0,5 s, ogni query ~60–100 ms. Il pool tiene
  le connessioni aperte (keep-alive, idle 30 min) e le liste sono in cache in memoria per 60 s,
  invalidata a ogni modifica fatta dal sito.
- Ricerca, filtri e ordinamenti girano nel browser: digitare non fa query.
- Niente font o immagini pesanti: icone SVG inline, font di sistema, copertine con lazy loading.

## AniList

- **Import**: pagina `/anilist`, inserisci il tuo username (lista pubblica). Mostra cosa è nuovo,
  cosa ha lo stesso titolo di una voce esistente (da collegare) e cosa è diverso.
- **Collega / aggiorna dati**: dalla scheda di un anime, per prendere copertina, episodi totali,
  generi e anni da AniList.
- **Sincronizzazione**: con `ANILIST_TOKEN` nel `.env`, ogni modifica di episodi visti, stato o voto
  di un anime collegato (anche il pulsante "+1 ep") viene scritta anche sulla tua lista AniList.
  Il token si ottiene creando un client su https://anilist.co/settings/developer (redirect
  `https://anilist.co/api/v2/oauth/pin`) e aprendo
  `https://anilist.co/api/v2/oauth/authorize?client_id=ID&response_type=token`. Dura un anno.

Al primo avvio il sito aggiunge la colonna `serie_tv.id_anilist` se manca (nullable, nessun dato toccato).
Per saltare il controllo: `SKIP_MIGRATIONS=1`.
