/**
 * SPOT 01 — "Il tuo prossimo cliente potrebbe essere a un click"
 *
 * UNICO file da toccare per cambiare testi, durate delle scene,
 * sito mostrato nel monitor e audio. Le scene leggono solo da qui.
 */
import { CANVAS } from "../brand/theme";

export type Word = { t: string; hi?: boolean };
/** Un titolo è un array di righe; ogni riga è un array di parole (hi = evidenziata lime). */
export type Headline = Word[][];

const W = (t: string, hi = false): Word => ({ t, hi });

export const SPOT01 = {
  id: "Spot01",
  fps: CANVAS.fps,

  /** Durata di ogni scena in SECONDI. Cambiandola, l'intero video si ricalcola. */
  scenes: {
    problem: 5,
    discovery: 5,
    experience: 9,
    conversion: 6,
    result: 7,
    brand: 8,
  },

  copy: {
    problem: [
      [W("HAI"), W("UN'ATTIVITÀ.", true)],
      [W("MA"), W("I"), W("CLIENTI")],
      [W("NON"), W("TI"), W("TROVANO.", true)],
    ] as Headline,
    discovery: [
      [W("TUTTO")],
      [W("INIZIA", true)],
      [W("DA"), W("UNA"), W("RICERCA.")],
    ] as Headline,
    experience: [
      [W("UN"), W("SITO"), W("CHE")],
      [W("CATTURA", true)],
      [W("L'ATTENZIONE.")],
    ] as Headline,
    conversion: [
      [W("OGNI"), W("ELEMENTO")],
      [W("HA"), W("UNO"), W("SCOPO:")],
      [W("CONVERTIRE.", true)],
    ] as Headline,
    result: [
      [W("DA"), W("VISITATORI")],
      [W("A"), W("POTENZIALI", true)],
      [W("CLIENTI.", true)],
    ] as Headline,
    brand: {
      headline: [
        [W("IL"), W("TUO"), W("PROSSIMO")],
        [W("CLIENTE"), W("POTREBBE")],
        [W("ESSERE"), W("A"), W("UN", true), W("CLICK", true)],
      ] as Headline,
      sub: "REALIZZIAMO IL TUO SITO.",
      cta: "SCRIVICI IN DM",
    },
    searchQuery: "CERCO UN PROFESSIONISTA",
    searchPlaceholder: "Cerca online…",
    ctaLabel: "CONTATTACI",
    contactTitle: "NUOVA RICHIESTA",
    contactConfirm: "RICHIESTA INVIATA",
    notifications: [
      { title: "NUOVA RICHIESTA DI CONTATTO", body: "Un visitatore ha compilato il modulo" },
      { title: "RICHIESTA DI PREVENTIVO", body: "Interessato ai tuoi servizi" },
      { title: "NUOVO MESSAGGIO", body: "Ciao, vorrei maggiori informazioni" },
    ],
    chartLabelX: "VISITE",
    chartLabelY: "CONTATTI",
    disclaimer: "Rappresentazione illustrativa. I risultati dipendono dall'attività.",
    brandName: "AC WEB STUDIO",
    brandMark: "AC",
    brandTail: "WEB STUDIO",
  },

  /**
   * SITO MOSTRATO NEL MONITOR (scena 3-4).
   *  - "placeholder": sito fittizio costruito in React (src/site/PlaceholderSite.tsx)
   *  - "capture":     screenshot reale full-page prodotto da `npm run site:capture`
   *  - "iframe":      sito live (solo anteprima Studio; non sincronizzato al frame)
   */
  site: {
    mode: "placeholder" as "placeholder" | "capture" | "iframe",
    /** Larghezza CSS con cui il sito viene "renderizzato" prima di essere scalato nel monitor. */
    viewportWidth: 1280,
    /** Testo mostrato nella barra degli indirizzi. */
    displayUrl: "latuaattivita.it",
    capture: {
      image: "site/capture.png",
      meta: "site/capture.json",
    },
    iframeUrl: "http://localhost:4173",
    /**
     * Scroll (scena 3): posizioni come frazione 0..1 dello scroll massimo,
     * distribuite uniformemente nella scena con pause morbide.
     */
    scrollStops: [0, 0.13, 0.31, 0.64, 1] as number[],
    /** Frazione (della durata scena) in cui lo scroll parte / finisce. */
    scrollWindow: [0.12, 0.92] as [number, number],
    /** Zoom del contenuto del sito dentro il monitor (1 = larghezza intera). */
    zoom: 1,
    /** Fotogramma del sito su cui avviene il click (scena 4): frazione di scroll. */
    ctaScroll: 0,
    /** Area del pulsante CTA in px-sito. Per `capture` viene letta da capture.json. */
    cta: null as null | { x: number; y: number; w: number; h: number },
    /** "native": il pulsante è già nel sito (anello pulsante) · "overlay": viene disegnato sopra. */
    ctaMode: "native" as "native" | "overlay",
  },

  audio: {
    /** File in public/. Generabile con `npm run audio`. Metti enabled:false per renderizzare muto. */
    enabled: true,
    src: "audio/spot01-soundtrack.mp3",
    volume: 0.9,
    fadeOutSeconds: 1.2,
  },
};

export type SpotConfig = typeof SPOT01;

export const sceneFrames = (cfg: SpotConfig = SPOT01) => {
  const order = ["problem", "discovery", "experience", "conversion", "result", "brand"] as const;
  let from = 0;
  const out = {} as Record<(typeof order)[number], { from: number; dur: number }>;
  for (const k of order) {
    const dur = Math.round(cfg.scenes[k] * cfg.fps);
    out[k] = { from, dur };
    from += dur;
  }
  return { scenes: out, total: from };
};
