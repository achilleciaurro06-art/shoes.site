# AC WEB STUDIO — Video Motion Graphics

Progetto [Remotion](https://remotion.dev) (React → MP4) per i video marketing animati di AC Web Studio.
Primo video: **Spot 01 — "Il tuo prossimo cliente potrebbe essere a un click"** · 1080×1920 · 30 fps · 40 s.

> Vive nella sottocartella `acweb-video/` e **non tocca** il sito del repository (`index.html`, `src/`, `build.py`…).

## Comandi

| Comando | Cosa fa |
|---|---|
| `npm install` | installa le dipendenze (una volta) |
| `npm run dev` | apre **Remotion Studio**: anteprima riproducibile con timeline, scrub, hot-reload |
| `npm run render` | esporta `out/AC-WebStudio-Spot01.mp4` (H.264, audio AAC) |
| `npm run still -- --frame=300 out/f.png` | un singolo fotogramma |
| `npm run sheet -- out/frames "2,6,11,22" 0.4` | contact sheet di controllo a tempi precisi (secondi) |
| `npm run audio` | rigenera la colonna sonora originale (`public/audio/`) |
| `npm run site:capture -- <repo\|URL>` | cattura il sito reale da mostrare nel monitor |

## Struttura

```
src/
  brand/        theme.ts (palette, font, safe area) · fonts.tsx   ← identità, riusata da tutti i video
  config/       spot01.ts  ← TESTI, DURATE, SITO, AUDIO · stage.ts (geometrie di passaggio fra scene)
  components/   Stickman (rig) · BrowserWindow · SiteWindow · Kinetic (tipografia) · Logo · Icons · Backdrop
  site/         SiteViewport (scroll/zoom) · PlaceholderSite · SiteProvider (placeholder | capture | iframe)
  scenes/       SceneProblem · SceneDiscovery · SceneExperience · SceneConversion · SceneResult · SceneBrand
  compositions/ Spot01.tsx  ← montaggio delle 6 scene + audio
  lib/anim.ts   curve di easing e helper di timing (nessun random: tutto deterministico)
tools/          capture-site.mjs · make_soundtrack.py · contact-sheet.mjs
public/         fonts/ · audio/ · site/ (capture.png + capture.json)
```

## Come si modifica

- **Testi** → `src/config/spot01.ts › copy` (le parole con `true` come secondo argomento di `W()` sono evidenziate in lime).
- **Durata delle scene** → `spot01.ts › scenes` (in secondi). La durata totale e la colonna sonora (`npm run audio`) si ricalcolano.
- **Colori / font / aree di sicurezza** → `src/brand/theme.ts`.
- **Animazioni** → ogni scena è un componente in `src/scenes/`, con i tempi (frame locali) in un oggetto `T` o in chiamate `prog(frame, inizio, durata, easing)`.
- **Personaggi** → `components/Stickman.tsx`: il design è fisso; le pose (`POSE.*`) sono solo numeri (angoli, espressione) e si miscelano con `mixPose`.
- **Transizioni** → le scene condividono lo stato di passaggio (`config/stage.ts`): ciò che esce da una scena è dove inizia la successiva.
- **Nuovo video** → copia `config/spot01.ts` e `compositions/Spot01.tsx` in `spot02`, crea le nuove scene riusando `components/`, registra una `<Composition>` in `src/Root.tsx`.

## Mostrare un sito reale (scene 3-5)

```bash
# progetto locale (avvia dev/start di package.json, oppure server statico se è HTML puro)
npm run site:capture -- ../percorso/del/repo --cta-text "contattaci"
# oppure un URL già online
npm run site:capture -- https://esempio.it --cta ".btn-primary"
```

Poi in `src/config/spot01.ts › site` imposta `mode: "capture"`. Il sito viene catturato full-page a 1280 px (con scroll preliminare per attivare lazy-load/animazioni d'ingresso) e inserito nella finestra browser stilizzata.
Si controllano da `site`: `scrollStops` (sezioni mostrate), `scrollWindow` (quando parte/finisce lo scroll), `zoom`, `viewportWidth`, `displayUrl`, `cta` / `ctaMode` (`native` = anello attorno al pulsante reale, `overlay` = pulsante lime disegnato sopra).

- `mode: "placeholder"` (attuale): sito fittizio "NORDA" in `src/site/PlaceholderSite.tsx`, con un **diorama 3D** (`src/site/Diorama.tsx`): un'azienda vista dall'alto, come da drone, che ruota su se stessa in base allo scroll (angolo = `28 + scrollY·0.4`). È CSS 3D puro, quindi deterministico nel render.
- `mode: "iframe"`: sito live (`npm run dev` del sito) per anteprima in Studio. Non è sincronizzato ai frame: usarlo solo per l'anteprima, **non per il render finale**.
- Limite noto: la modalità `capture` mostra un'immagine statica scrollata, quindi le animazioni *interne* al sito non si muovono. Per mostrarle servirebbe una registrazione video dello scroll (non implementata).

## Audio

`public/audio/spot01-soundtrack.mp3` è una traccia elettronica **originale sintetizzata da zero** (120 BPM, nessuna licenza esterna) con SFX agganciati alle animazioni (digitazione, click, notifiche, impatto logo).
Per usare un'altra traccia: metti il file in `public/audio/` e cambia `audio.src`; `audio.enabled: false` per render muto.

## Aree di sicurezza (Instagram / TikTok)

Definite in `theme.ts › SAFE`: top 230 px, bottom 440 px, lati 70 px. I titoli e i CTA stanno dentro; solo scenografia (ombre, monitor) sfiora i margini.
