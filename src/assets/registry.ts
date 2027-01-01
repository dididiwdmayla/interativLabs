// GERADO por npm run assets; não editar à mão.
export type AssetGroup =
  | "palco"
  | "ferragens"
  | "molas"
  | "materiais"
  | "efeitos"
  | "entrada"
  | "esferas"
  | "miolos"
  | "pontas"
  | "instrumentos"
  | "objetos"
  | "capas"
  | "maos"
  | "gaveta"
  | "marcas";
export type AssetTint = "ink" | "gold" | "stage" | "ink-2" | "ember";
export interface AssetSources {
  readonly x1: string;
  readonly x2: string;
}
export interface Asset {
  readonly id: string;
  readonly group: AssetGroup;
  readonly src: AssetSources;
  readonly width: number;
  readonly height: number;
  readonly anchor: { readonly x: number; readonly y: number };
  readonly mmPerPx: number | null;
  readonly repeat: "none" | "x" | "xy";
  readonly tints: readonly { readonly token: AssetTint; readonly src: AssetSources }[];
  /** peças redondas sem escala física: Ø do círculo como fração da largura */
  readonly diameter?: number;
}
const url = (path: string): string => import.meta.env.BASE_URL + path;
export const assets = {
  "paper-stage": {
    id: "paper-stage",
    group: "palco",
    src: {
      x1: url("assets/palco/paper-stage.webp"),
      x2: url("assets/palco/paper-stage@2x.webp"),
    },
    width: 512,
    height: 512,
    anchor: {
      x: 0,
      y: 0,
    },
    mmPerPx: null,
    repeat: "xy",
    tints: [],
  },
  "paper-chrome": {
    id: "paper-chrome",
    group: "palco",
    src: {
      x1: url("assets/palco/paper-chrome.webp"),
      x2: url("assets/palco/paper-chrome@2x.webp"),
    },
    width: 512,
    height: 512,
    anchor: {
      x: 0,
      y: 0,
    },
    mmPerPx: null,
    repeat: "xy",
    tints: [],
  },
  "paper-surface": {
    id: "paper-surface",
    group: "palco",
    src: {
      x1: url("assets/palco/paper-surface.webp"),
      x2: url("assets/palco/paper-surface@2x.webp"),
    },
    width: 512,
    height: 512,
    anchor: {
      x: 0,
      y: 0,
    },
    mmPerPx: null,
    repeat: "xy",
    tints: [],
  },
  "hw-screw-slot": {
    id: "hw-screw-slot",
    group: "ferragens",
    src: {
      x1: url("assets/ferragens/hw-screw-slot.webp"),
      x2: url("assets/ferragens/hw-screw-slot@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0.5009012672942612,
      y: 0.5004765762365386,
    },
    mmPerPx: 0.02552114272971297,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/ferragens/hw-screw-slot.webp"),
          x2: url("assets/ferragens/hw-screw-slot@2x.webp"),
        },
      },
      {
        token: "gold",
        src: {
          x1: url("assets/ferragens/hw-screw-slot-gold.webp"),
          x2: url("assets/ferragens/hw-screw-slot-gold@2x.webp"),
        },
      },
    ],
  },
  "hw-screw-hex": {
    id: "hw-screw-hex",
    group: "ferragens",
    src: {
      x1: url("assets/ferragens/hw-screw-hex.webp"),
      x2: url("assets/ferragens/hw-screw-hex@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0.5008608433058873,
      y: 0.5006671611296737,
    },
    mmPerPx: 0.025623213311087877,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/ferragens/hw-screw-hex.webp"),
          x2: url("assets/ferragens/hw-screw-hex@2x.webp"),
        },
      },
      {
        token: "gold",
        src: {
          x1: url("assets/ferragens/hw-screw-hex-gold.webp"),
          x2: url("assets/ferragens/hw-screw-hex-gold@2x.webp"),
        },
      },
    ],
  },
  "hw-axle": {
    id: "hw-axle",
    group: "ferragens",
    src: {
      x1: url("assets/ferragens/hw-axle.webp"),
      x2: url("assets/ferragens/hw-axle@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0.5006983954301089,
      y: 0.5006255386822855,
    },
    mmPerPx: 0.034141117337045356,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/ferragens/hw-axle.webp"),
          x2: url("assets/ferragens/hw-axle@2x.webp"),
        },
      },
      {
        token: "gold",
        src: {
          x1: url("assets/ferragens/hw-axle-gold.webp"),
          x2: url("assets/ferragens/hw-axle-gold@2x.webp"),
        },
      },
    ],
  },
  "hw-pin": {
    id: "hw-pin",
    group: "ferragens",
    src: {
      x1: url("assets/ferragens/hw-pin.webp"),
      x2: url("assets/ferragens/hw-pin@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0.5007618576269749,
      y: 0.5004530577436689,
    },
    mmPerPx: 0.01705390050465899,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/ferragens/hw-pin.webp"),
          x2: url("assets/ferragens/hw-pin@2x.webp"),
        },
      },
      {
        token: "gold",
        src: {
          x1: url("assets/ferragens/hw-pin-gold.webp"),
          x2: url("assets/ferragens/hw-pin-gold@2x.webp"),
        },
      },
    ],
  },
  "hw-rivet": {
    id: "hw-rivet",
    group: "ferragens",
    src: {
      x1: url("assets/ferragens/hw-rivet.webp"),
      x2: url("assets/ferragens/hw-rivet@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0.5009311435834692,
      y: 0.5002158805134622,
    },
    mmPerPx: 0.021184216495198707,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/ferragens/hw-rivet.webp"),
          x2: url("assets/ferragens/hw-rivet@2x.webp"),
        },
      },
      {
        token: "gold",
        src: {
          x1: url("assets/ferragens/hw-rivet-gold.webp"),
          x2: url("assets/ferragens/hw-rivet-gold@2x.webp"),
        },
      },
    ],
  },
  "hw-bearing": {
    id: "hw-bearing",
    group: "ferragens",
    src: {
      x1: url("assets/ferragens/hw-bearing.webp"),
      x2: url("assets/ferragens/hw-bearing@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0.5006643212399118,
      y: 0.5003561976862134,
    },
    mmPerPx: 0.04303334860983612,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/ferragens/hw-bearing.webp"),
          x2: url("assets/ferragens/hw-bearing@2x.webp"),
        },
      },
      {
        token: "gold",
        src: {
          x1: url("assets/ferragens/hw-bearing-gold.webp"),
          x2: url("assets/ferragens/hw-bearing-gold@2x.webp"),
        },
      },
    ],
  },
  "hw-sensor": {
    id: "hw-sensor",
    group: "ferragens",
    src: {
      x1: url("assets/ferragens/hw-sensor.webp"),
      x2: url("assets/ferragens/hw-sensor@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0.5002731391491616,
      y: 0.5007703307853454,
    },
    mmPerPx: 0.029277578747898176,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/ferragens/hw-sensor.webp"),
          x2: url("assets/ferragens/hw-sensor@2x.webp"),
        },
      },
      {
        token: "gold",
        src: {
          x1: url("assets/ferragens/hw-sensor-gold.webp"),
          x2: url("assets/ferragens/hw-sensor-gold@2x.webp"),
        },
      },
    ],
  },
  "spring-coil": {
    id: "spring-coil",
    group: "molas",
    src: {
      x1: url("assets/molas/spring-coil.webp"),
      x2: url("assets/molas/spring-coil@2x.webp"),
    },
    width: 64,
    height: 256,
    anchor: {
      x: 0,
      y: 0.5,
    },
    mmPerPx: 0.04411764705882353,
    repeat: "x",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/molas/spring-coil.webp"),
          x2: url("assets/molas/spring-coil@2x.webp"),
        },
      },
      {
        token: "gold",
        src: {
          x1: url("assets/molas/spring-coil-gold.webp"),
          x2: url("assets/molas/spring-coil-gold@2x.webp"),
        },
      },
    ],
  },
  "spring-end": {
    id: "spring-end",
    group: "molas",
    src: {
      x1: url("assets/molas/spring-end.webp"),
      x2: url("assets/molas/spring-end@2x.webp"),
    },
    width: 156,
    height: 256,
    anchor: {
      x: 0.5899715741550708,
      y: 0.49318230321734174,
    },
    mmPerPx: 0.04411764705882353,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/molas/spring-end.webp"),
          x2: url("assets/molas/spring-end@2x.webp"),
        },
      },
      {
        token: "gold",
        src: {
          x1: url("assets/molas/spring-end-gold.webp"),
          x2: url("assets/molas/spring-end-gold@2x.webp"),
        },
      },
    ],
  },
  "tex-ink-wear": {
    id: "tex-ink-wear",
    group: "materiais",
    src: {
      x1: url("assets/materiais/tex-ink-wear.webp"),
      x2: url("assets/materiais/tex-ink-wear@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0,
      y: 0,
    },
    mmPerPx: null,
    repeat: "xy",
    tints: [
      {
        token: "stage",
        src: {
          x1: url("assets/materiais/tex-ink-wear.webp"),
          x2: url("assets/materiais/tex-ink-wear@2x.webp"),
        },
      },
    ],
  },
  "hatch-wood": {
    id: "hatch-wood",
    group: "materiais",
    src: {
      x1: url("assets/materiais/hatch-wood.webp"),
      x2: url("assets/materiais/hatch-wood@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0,
      y: 0,
    },
    mmPerPx: null,
    repeat: "xy",
    tints: [
      {
        token: "ink-2",
        src: {
          x1: url("assets/materiais/hatch-wood.webp"),
          x2: url("assets/materiais/hatch-wood@2x.webp"),
        },
      },
    ],
  },
  "fx-gas-1": {
    id: "fx-gas-1",
    group: "efeitos",
    src: {
      x1: url("assets/efeitos/fx-gas-1.webp"),
      x2: url("assets/efeitos/fx-gas-1@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0,
      y: 0,
    },
    mmPerPx: null,
    repeat: "xy",
    tints: [
      {
        token: "ink-2",
        src: {
          x1: url("assets/efeitos/fx-gas-1.webp"),
          x2: url("assets/efeitos/fx-gas-1@2x.webp"),
        },
      },
      {
        token: "ember",
        src: {
          x1: url("assets/efeitos/fx-gas-1-ember.webp"),
          x2: url("assets/efeitos/fx-gas-1-ember@2x.webp"),
        },
      },
    ],
  },
  "fx-gas-2": {
    id: "fx-gas-2",
    group: "efeitos",
    src: {
      x1: url("assets/efeitos/fx-gas-2.webp"),
      x2: url("assets/efeitos/fx-gas-2@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0,
      y: 0,
    },
    mmPerPx: null,
    repeat: "xy",
    tints: [
      {
        token: "ink-2",
        src: {
          x1: url("assets/efeitos/fx-gas-2.webp"),
          x2: url("assets/efeitos/fx-gas-2@2x.webp"),
        },
      },
      {
        token: "ember",
        src: {
          x1: url("assets/efeitos/fx-gas-2-ember.webp"),
          x2: url("assets/efeitos/fx-gas-2-ember@2x.webp"),
        },
      },
    ],
  },
  "fx-gas-3": {
    id: "fx-gas-3",
    group: "efeitos",
    src: {
      x1: url("assets/efeitos/fx-gas-3.webp"),
      x2: url("assets/efeitos/fx-gas-3@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0,
      y: 0,
    },
    mmPerPx: null,
    repeat: "xy",
    tints: [
      {
        token: "ink-2",
        src: {
          x1: url("assets/efeitos/fx-gas-3.webp"),
          x2: url("assets/efeitos/fx-gas-3@2x.webp"),
        },
      },
      {
        token: "ember",
        src: {
          x1: url("assets/efeitos/fx-gas-3-ember.webp"),
          x2: url("assets/efeitos/fx-gas-3-ember@2x.webp"),
        },
      },
    ],
  },
  "fx-exhaust": {
    id: "fx-exhaust",
    group: "efeitos",
    src: {
      x1: url("assets/efeitos/fx-exhaust.webp"),
      x2: url("assets/efeitos/fx-exhaust@2x.webp"),
    },
    width: 256,
    height: 204,
    anchor: {
      x: 0.06,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [],
  },
  "fx-spark-1": {
    id: "fx-spark-1",
    group: "efeitos",
    src: {
      x1: url("assets/efeitos/fx-spark-1.webp"),
      x2: url("assets/efeitos/fx-spark-1@2x.webp"),
    },
    width: 64,
    height: 64,
    anchor: {
      x: 0.04073370299531509,
      y: 0.5276982066546532,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/efeitos/fx-spark-1.webp"),
          x2: url("assets/efeitos/fx-spark-1@2x.webp"),
        },
      },
    ],
  },
  "fx-spark-2": {
    id: "fx-spark-2",
    group: "efeitos",
    src: {
      x1: url("assets/efeitos/fx-spark-2.webp"),
      x2: url("assets/efeitos/fx-spark-2@2x.webp"),
    },
    width: 64,
    height: 91,
    anchor: {
      x: 0.23337619620542588,
      y: 0.5725902766336347,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/efeitos/fx-spark-2.webp"),
          x2: url("assets/efeitos/fx-spark-2@2x.webp"),
        },
      },
    ],
  },
  "fx-spark-3": {
    id: "fx-spark-3",
    group: "efeitos",
    src: {
      x1: url("assets/efeitos/fx-spark-3.webp"),
      x2: url("assets/efeitos/fx-spark-3@2x.webp"),
    },
    width: 64,
    height: 66,
    anchor: {
      x: 0.3913990017008204,
      y: 0.5029586256757729,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/efeitos/fx-spark-3.webp"),
          x2: url("assets/efeitos/fx-spark-3@2x.webp"),
        },
      },
    ],
  },
  "scene-entry": {
    id: "scene-entry",
    group: "entrada",
    src: {
      x1: url("assets/entrada/scene-entry.webp"),
      x2: url("assets/entrada/scene-entry@2x.webp"),
    },
    width: 512,
    height: 734,
    anchor: {
      x: 0.5,
      y: 0,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [],
  },
  "mask-develop": {
    id: "mask-develop",
    group: "entrada",
    src: {
      x1: url("assets/entrada/mask-develop.webp"),
      x2: url("assets/entrada/mask-develop@2x.webp"),
    },
    width: 768,
    height: 512,
    anchor: {
      x: 0,
      y: 0,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [],
  },
  "hw-screw-cross": {
    id: "hw-screw-cross",
    group: "ferragens",
    src: {
      x1: url("assets/ferragens/hw-screw-cross.webp"),
      x2: url("assets/ferragens/hw-screw-cross@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0.5009723444723467,
      y: 0.5003185167285626,
    },
    mmPerPx: 0.025609183197946937,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/ferragens/hw-screw-cross.webp"),
          x2: url("assets/ferragens/hw-screw-cross@2x.webp"),
        },
      },
      {
        token: "gold",
        src: {
          x1: url("assets/ferragens/hw-screw-cross-gold.webp"),
          x2: url("assets/ferragens/hw-screw-cross-gold@2x.webp"),
        },
      },
    ],
  },
  "hw-bolt-hex": {
    id: "hw-bolt-hex",
    group: "ferragens",
    src: {
      x1: url("assets/ferragens/hw-bolt-hex.webp"),
      x2: url("assets/ferragens/hw-bolt-hex@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0.5003903987723447,
      y: 0.5005395465362859,
    },
    mmPerPx: 0.029198755369466096,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/ferragens/hw-bolt-hex.webp"),
          x2: url("assets/ferragens/hw-bolt-hex@2x.webp"),
        },
      },
      {
        token: "gold",
        src: {
          x1: url("assets/ferragens/hw-bolt-hex-gold.webp"),
          x2: url("assets/ferragens/hw-bolt-hex-gold@2x.webp"),
        },
      },
    ],
  },
  "hw-bolt-square": {
    id: "hw-bolt-square",
    group: "ferragens",
    src: {
      x1: url("assets/ferragens/hw-bolt-square.webp"),
      x2: url("assets/ferragens/hw-bolt-square@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: 0.025346182634730537,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/ferragens/hw-bolt-square.webp"),
          x2: url("assets/ferragens/hw-bolt-square@2x.webp"),
        },
      },
      {
        token: "gold",
        src: {
          x1: url("assets/ferragens/hw-bolt-square-gold.webp"),
          x2: url("assets/ferragens/hw-bolt-square-gold@2x.webp"),
        },
      },
    ],
  },
  "hw-screw-thumb": {
    id: "hw-screw-thumb",
    group: "ferragens",
    src: {
      x1: url("assets/ferragens/hw-screw-thumb.webp"),
      x2: url("assets/ferragens/hw-screw-thumb@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0.5003402627733791,
      y: 0.5010068405190519,
    },
    mmPerPx: 0.025810278037515493,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/ferragens/hw-screw-thumb.webp"),
          x2: url("assets/ferragens/hw-screw-thumb@2x.webp"),
        },
      },
      {
        token: "gold",
        src: {
          x1: url("assets/ferragens/hw-screw-thumb-gold.webp"),
          x2: url("assets/ferragens/hw-screw-thumb-gold@2x.webp"),
        },
      },
    ],
  },
  "hw-nut-castle": {
    id: "hw-nut-castle",
    group: "ferragens",
    src: {
      x1: url("assets/ferragens/hw-nut-castle.webp"),
      x2: url("assets/ferragens/hw-nut-castle@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0.5008449028329606,
      y: 0.5003687722264114,
    },
    mmPerPx: 0.03731187388178554,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/ferragens/hw-nut-castle.webp"),
          x2: url("assets/ferragens/hw-nut-castle@2x.webp"),
        },
      },
      {
        token: "gold",
        src: {
          x1: url("assets/ferragens/hw-nut-castle-gold.webp"),
          x2: url("assets/ferragens/hw-nut-castle-gold@2x.webp"),
        },
      },
    ],
  },
  "ball-steel": {
    id: "ball-steel",
    group: "esferas",
    src: {
      x1: url("assets/esferas/ball-steel.webp"),
      x2: url("assets/esferas/ball-steel@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0.5000495626465705,
      y: 0.5008671114139303,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/esferas/ball-steel.webp"),
          x2: url("assets/esferas/ball-steel@2x.webp"),
        },
      },
    ],
    diameter: 0.925604,
  },
  "ball-aluminum": {
    id: "ball-aluminum",
    group: "esferas",
    src: {
      x1: url("assets/esferas/ball-aluminum.webp"),
      x2: url("assets/esferas/ball-aluminum@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0.5013418530351438,
      y: 0.5005750798722045,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/esferas/ball-aluminum.webp"),
          x2: url("assets/esferas/ball-aluminum@2x.webp"),
        },
      },
    ],
    diameter: 0.924633,
  },
  "ball-brass": {
    id: "ball-brass",
    group: "esferas",
    src: {
      x1: url("assets/esferas/ball-brass.webp"),
      x2: url("assets/esferas/ball-brass@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0.5005865953404013,
      y: 0.5007687226941293,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/esferas/ball-brass.webp"),
          x2: url("assets/esferas/ball-brass@2x.webp"),
        },
      },
    ],
    diameter: 0.925612,
  },
  "ball-polymer": {
    id: "ball-polymer",
    group: "esferas",
    src: {
      x1: url("assets/esferas/ball-polymer.webp"),
      x2: url("assets/esferas/ball-polymer@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0.5008632754110108,
      y: 0.5007663380051481,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/esferas/ball-polymer.webp"),
          x2: url("assets/esferas/ball-polymer@2x.webp"),
        },
      },
    ],
    diameter: 0.925875,
  },
  "ball-rubber": {
    id: "ball-rubber",
    group: "esferas",
    src: {
      x1: url("assets/esferas/ball-rubber.webp"),
      x2: url("assets/esferas/ball-rubber@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0.5005496869246042,
      y: 0.5004444876481143,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/esferas/ball-rubber.webp"),
          x2: url("assets/esferas/ball-rubber@2x.webp"),
        },
      },
    ],
    diameter: 0.925266,
  },
  "ball-wood": {
    id: "ball-wood",
    group: "esferas",
    src: {
      x1: url("assets/esferas/ball-wood.webp"),
      x2: url("assets/esferas/ball-wood@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0.5001444001409465,
      y: 0.500961592848717,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/esferas/ball-wood.webp"),
          x2: url("assets/esferas/ball-wood@2x.webp"),
        },
      },
    ],
    diameter: 0.925107,
  },
  "hub-spokes-curved": {
    id: "hub-spokes-curved",
    group: "miolos",
    src: {
      x1: url("assets/miolos/hub-spokes-curved.webp"),
      x2: url("assets/miolos/hub-spokes-curved@2x.webp"),
    },
    width: 320,
    height: 320,
    anchor: {
      x: 0.5006724436182661,
      y: 0.5000663314384539,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/miolos/hub-spokes-curved.webp"),
          x2: url("assets/miolos/hub-spokes-curved@2x.webp"),
        },
      },
    ],
    diameter: 0.925305,
  },
  "hub-spokes-straight": {
    id: "hub-spokes-straight",
    group: "miolos",
    src: {
      x1: url("assets/miolos/hub-spokes-straight.webp"),
      x2: url("assets/miolos/hub-spokes-straight@2x.webp"),
    },
    width: 320,
    height: 320,
    anchor: {
      x: 0.5006989546987292,
      y: 0.5008470346718795,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/miolos/hub-spokes-straight.webp"),
          x2: url("assets/miolos/hub-spokes-straight@2x.webp"),
        },
      },
    ],
    diameter: 0.925536,
  },
  "hub-dimples": {
    id: "hub-dimples",
    group: "miolos",
    src: {
      x1: url("assets/miolos/hub-dimples.webp"),
      x2: url("assets/miolos/hub-dimples@2x.webp"),
    },
    width: 320,
    height: 320,
    anchor: {
      x: 0.5007151380401894,
      y: 0.5000718609180748,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/miolos/hub-dimples.webp"),
          x2: url("assets/miolos/hub-dimples@2x.webp"),
        },
      },
    ],
    diameter: 0.925521,
  },
  "hub-rosette": {
    id: "hub-rosette",
    group: "miolos",
    src: {
      x1: url("assets/miolos/hub-rosette.webp"),
      x2: url("assets/miolos/hub-rosette@2x.webp"),
    },
    width: 320,
    height: 320,
    anchor: {
      x: 0.5008595165810296,
      y: 0.5002103078520264,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/miolos/hub-rosette.webp"),
          x2: url("assets/miolos/hub-rosette@2x.webp"),
        },
      },
    ],
    diameter: 0.925761,
  },
  "knob-grip": {
    id: "knob-grip",
    group: "pontas",
    src: {
      x1: url("assets/pontas/knob-grip.webp"),
      x2: url("assets/pontas/knob-grip@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0.5006717163162256,
      y: 0.5002441679990774,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/pontas/knob-grip.webp"),
          x2: url("assets/pontas/knob-grip@2x.webp"),
        },
      },
    ],
    diameter: 0.925512,
  },
  "rod-eye": {
    id: "rod-eye",
    group: "pontas",
    src: {
      x1: url("assets/pontas/rod-eye.webp"),
      x2: url("assets/pontas/rod-eye@2x.webp"),
    },
    width: 256,
    height: 196,
    anchor: {
      x: 0.35439807711850585,
      y: 0.5023531442500574,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/pontas/rod-eye.webp"),
          x2: url("assets/pontas/rod-eye@2x.webp"),
        },
      },
      {
        token: "gold",
        src: {
          x1: url("assets/pontas/rod-eye-gold.webp"),
          x2: url("assets/pontas/rod-eye-gold@2x.webp"),
        },
      },
    ],
    diameter: 0.290595,
  },
  "cable-eye": {
    id: "cable-eye",
    group: "pontas",
    src: {
      x1: url("assets/pontas/cable-eye.webp"),
      x2: url("assets/pontas/cable-eye@2x.webp"),
    },
    width: 256,
    height: 149,
    anchor: {
      x: 0.27822467767101966,
      y: 0.5086414693148188,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/pontas/cable-eye.webp"),
          x2: url("assets/pontas/cable-eye@2x.webp"),
        },
      },
      {
        token: "gold",
        src: {
          x1: url("assets/pontas/cable-eye-gold.webp"),
          x2: url("assets/pontas/cable-eye-gold@2x.webp"),
        },
      },
    ],
    diameter: 0.239512,
  },
  "bob-pendulum": {
    id: "bob-pendulum",
    group: "pontas",
    src: {
      x1: url("assets/pontas/bob-pendulum.webp"),
      x2: url("assets/pontas/bob-pendulum@2x.webp"),
    },
    width: 320,
    height: 392,
    anchor: {
      x: 0.5006902760490153,
      y: 0.47276846656732663,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/pontas/bob-pendulum.webp"),
          x2: url("assets/pontas/bob-pendulum@2x.webp"),
        },
      },
    ],
    diameter: 0.902649,
  },
  "hatch-cast-iron": {
    id: "hatch-cast-iron",
    group: "materiais",
    src: {
      x1: url("assets/materiais/hatch-cast-iron.webp"),
      x2: url("assets/materiais/hatch-cast-iron@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0,
      y: 0,
    },
    mmPerPx: null,
    repeat: "xy",
    tints: [
      {
        token: "ink-2",
        src: {
          x1: url("assets/materiais/hatch-cast-iron.webp"),
          x2: url("assets/materiais/hatch-cast-iron@2x.webp"),
        },
      },
    ],
  },
  "hatch-leather": {
    id: "hatch-leather",
    group: "materiais",
    src: {
      x1: url("assets/materiais/hatch-leather.webp"),
      x2: url("assets/materiais/hatch-leather@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0,
      y: 0,
    },
    mmPerPx: null,
    repeat: "xy",
    tints: [
      {
        token: "ink-2",
        src: {
          x1: url("assets/materiais/hatch-leather.webp"),
          x2: url("assets/materiais/hatch-leather@2x.webp"),
        },
      },
    ],
  },
  "hatch-stone": {
    id: "hatch-stone",
    group: "materiais",
    src: {
      x1: url("assets/materiais/hatch-stone.webp"),
      x2: url("assets/materiais/hatch-stone@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0,
      y: 0,
    },
    mmPerPx: null,
    repeat: "xy",
    tints: [
      {
        token: "ink-2",
        src: {
          x1: url("assets/materiais/hatch-stone.webp"),
          x2: url("assets/materiais/hatch-stone@2x.webp"),
        },
      },
    ],
  },
  "hatch-felt": {
    id: "hatch-felt",
    group: "materiais",
    src: {
      x1: url("assets/materiais/hatch-felt.webp"),
      x2: url("assets/materiais/hatch-felt@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0,
      y: 0,
    },
    mmPerPx: null,
    repeat: "xy",
    tints: [
      {
        token: "ink-2",
        src: {
          x1: url("assets/materiais/hatch-felt.webp"),
          x2: url("assets/materiais/hatch-felt@2x.webp"),
        },
      },
    ],
  },
  "hatch-wood-fine": {
    id: "hatch-wood-fine",
    group: "materiais",
    src: {
      x1: url("assets/materiais/hatch-wood-fine.webp"),
      x2: url("assets/materiais/hatch-wood-fine@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0,
      y: 0,
    },
    mmPerPx: null,
    repeat: "xy",
    tints: [
      {
        token: "ink-2",
        src: {
          x1: url("assets/materiais/hatch-wood-fine.webp"),
          x2: url("assets/materiais/hatch-wood-fine@2x.webp"),
        },
      },
    ],
  },
  "finish-hammered": {
    id: "finish-hammered",
    group: "materiais",
    src: {
      x1: url("assets/materiais/finish-hammered.webp"),
      x2: url("assets/materiais/finish-hammered@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0,
      y: 0,
    },
    mmPerPx: null,
    repeat: "xy",
    tints: [
      {
        token: "ink-2",
        src: {
          x1: url("assets/materiais/finish-hammered.webp"),
          x2: url("assets/materiais/finish-hammered@2x.webp"),
        },
      },
    ],
  },
  "finish-damascus": {
    id: "finish-damascus",
    group: "materiais",
    src: {
      x1: url("assets/materiais/finish-damascus.webp"),
      x2: url("assets/materiais/finish-damascus@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0,
      y: 0,
    },
    mmPerPx: null,
    repeat: "xy",
    tints: [
      {
        token: "ink-2",
        src: {
          x1: url("assets/materiais/finish-damascus.webp"),
          x2: url("assets/materiais/finish-damascus@2x.webp"),
        },
      },
    ],
  },
  "finish-perlage": {
    id: "finish-perlage",
    group: "materiais",
    src: {
      x1: url("assets/materiais/finish-perlage.webp"),
      x2: url("assets/materiais/finish-perlage@2x.webp"),
    },
    width: 256,
    height: 288,
    anchor: {
      x: 0,
      y: 0,
    },
    mmPerPx: null,
    repeat: "xy",
    tints: [
      {
        token: "ink-2",
        src: {
          x1: url("assets/materiais/finish-perlage.webp"),
          x2: url("assets/materiais/finish-perlage@2x.webp"),
        },
      },
    ],
  },
  "finish-geneva": {
    id: "finish-geneva",
    group: "materiais",
    src: {
      x1: url("assets/materiais/finish-geneva.webp"),
      x2: url("assets/materiais/finish-geneva@2x.webp"),
    },
    width: 256,
    height: 381,
    anchor: {
      x: 0,
      y: 0,
    },
    mmPerPx: null,
    repeat: "xy",
    tints: [
      {
        token: "ink-2",
        src: {
          x1: url("assets/materiais/finish-geneva.webp"),
          x2: url("assets/materiais/finish-geneva@2x.webp"),
        },
      },
    ],
  },
  "finish-guilloche": {
    id: "finish-guilloche",
    group: "materiais",
    src: {
      x1: url("assets/materiais/finish-guilloche.webp"),
      x2: url("assets/materiais/finish-guilloche@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0,
      y: 0,
    },
    mmPerPx: null,
    repeat: "xy",
    tints: [
      {
        token: "ink-2",
        src: {
          x1: url("assets/materiais/finish-guilloche.webp"),
          x2: url("assets/materiais/finish-guilloche@2x.webp"),
        },
      },
    ],
  },
  "finish-knurl": {
    id: "finish-knurl",
    group: "materiais",
    src: {
      x1: url("assets/materiais/finish-knurl.webp"),
      x2: url("assets/materiais/finish-knurl@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0,
      y: 0,
    },
    mmPerPx: null,
    repeat: "xy",
    tints: [
      {
        token: "ink-2",
        src: {
          x1: url("assets/materiais/finish-knurl.webp"),
          x2: url("assets/materiais/finish-knurl@2x.webp"),
        },
      },
    ],
  },
  "fx-smoke-medium": {
    id: "fx-smoke-medium",
    group: "efeitos",
    src: {
      x1: url("assets/efeitos/fx-smoke-medium.webp"),
      x2: url("assets/efeitos/fx-smoke-medium@2x.webp"),
    },
    width: 192,
    height: 284,
    anchor: {
      x: 0.5,
      y: 1,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/efeitos/fx-smoke-medium.webp"),
          x2: url("assets/efeitos/fx-smoke-medium@2x.webp"),
        },
      },
    ],
  },
  "fx-smoke-large": {
    id: "fx-smoke-large",
    group: "efeitos",
    src: {
      x1: url("assets/efeitos/fx-smoke-large.webp"),
      x2: url("assets/efeitos/fx-smoke-large@2x.webp"),
    },
    width: 192,
    height: 274,
    anchor: {
      x: 0.5,
      y: 1,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/efeitos/fx-smoke-large.webp"),
          x2: url("assets/efeitos/fx-smoke-large@2x.webp"),
        },
      },
    ],
  },
  "fx-puff": {
    id: "fx-puff",
    group: "efeitos",
    src: {
      x1: url("assets/efeitos/fx-puff.webp"),
      x2: url("assets/efeitos/fx-puff@2x.webp"),
    },
    width: 128,
    height: 106,
    anchor: {
      x: 0.7167755991285403,
      y: 0.5019710906701709,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/efeitos/fx-puff.webp"),
          x2: url("assets/efeitos/fx-puff@2x.webp"),
        },
      },
    ],
  },
  "fx-impact-heavy": {
    id: "fx-impact-heavy",
    group: "efeitos",
    src: {
      x1: url("assets/efeitos/fx-impact-heavy.webp"),
      x2: url("assets/efeitos/fx-impact-heavy@2x.webp"),
    },
    width: 128,
    height: 128,
    anchor: {
      x: 0.516260162601626,
      y: 0.5630081300813008,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/efeitos/fx-impact-heavy.webp"),
          x2: url("assets/efeitos/fx-impact-heavy@2x.webp"),
        },
      },
    ],
  },
  "fx-chips-1": {
    id: "fx-chips-1",
    group: "efeitos",
    src: {
      x1: url("assets/efeitos/fx-chips-1.webp"),
      x2: url("assets/efeitos/fx-chips-1@2x.webp"),
    },
    width: 64,
    height: 64,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/efeitos/fx-chips-1.webp"),
          x2: url("assets/efeitos/fx-chips-1@2x.webp"),
        },
      },
    ],
  },
  "fx-chips-2": {
    id: "fx-chips-2",
    group: "efeitos",
    src: {
      x1: url("assets/efeitos/fx-chips-2.webp"),
      x2: url("assets/efeitos/fx-chips-2@2x.webp"),
    },
    width: 64,
    height: 64,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/efeitos/fx-chips-2.webp"),
          x2: url("assets/efeitos/fx-chips-2@2x.webp"),
        },
      },
    ],
  },
  "fx-chips-3": {
    id: "fx-chips-3",
    group: "efeitos",
    src: {
      x1: url("assets/efeitos/fx-chips-3.webp"),
      x2: url("assets/efeitos/fx-chips-3@2x.webp"),
    },
    width: 64,
    height: 64,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/efeitos/fx-chips-3.webp"),
          x2: url("assets/efeitos/fx-chips-3@2x.webp"),
        },
      },
    ],
  },
  "fx-chips-4": {
    id: "fx-chips-4",
    group: "efeitos",
    src: {
      x1: url("assets/efeitos/fx-chips-4.webp"),
      x2: url("assets/efeitos/fx-chips-4@2x.webp"),
    },
    width: 64,
    height: 64,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/efeitos/fx-chips-4.webp"),
          x2: url("assets/efeitos/fx-chips-4@2x.webp"),
        },
      },
    ],
  },
  "fx-chips-5": {
    id: "fx-chips-5",
    group: "efeitos",
    src: {
      x1: url("assets/efeitos/fx-chips-5.webp"),
      x2: url("assets/efeitos/fx-chips-5@2x.webp"),
    },
    width: 64,
    height: 64,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/efeitos/fx-chips-5.webp"),
          x2: url("assets/efeitos/fx-chips-5@2x.webp"),
        },
      },
    ],
  },
  "fx-chips-6": {
    id: "fx-chips-6",
    group: "efeitos",
    src: {
      x1: url("assets/efeitos/fx-chips-6.webp"),
      x2: url("assets/efeitos/fx-chips-6@2x.webp"),
    },
    width: 64,
    height: 64,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/efeitos/fx-chips-6.webp"),
          x2: url("assets/efeitos/fx-chips-6@2x.webp"),
        },
      },
    ],
  },
  "gauge-face": {
    id: "gauge-face",
    group: "instrumentos",
    src: {
      x1: url("assets/instrumentos/gauge-face.webp"),
      x2: url("assets/instrumentos/gauge-face@2x.webp"),
    },
    width: 256,
    height: 331,
    anchor: {
      x: 0.4935210969915126,
      y: 0.3760320030693885,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/instrumentos/gauge-face.webp"),
          x2: url("assets/instrumentos/gauge-face@2x.webp"),
        },
      },
    ],
    diameter: 0.737709,
  },
  "gauge-needle": {
    id: "gauge-needle",
    group: "instrumentos",
    src: {
      x1: url("assets/instrumentos/gauge-needle.webp"),
      x2: url("assets/instrumentos/gauge-needle@2x.webp"),
    },
    width: 256,
    height: 59,
    anchor: {
      x: 0.25283732660781844,
      y: 0.49453551912568305,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/instrumentos/gauge-needle.webp"),
          x2: url("assets/instrumentos/gauge-needle@2x.webp"),
        },
      },
      {
        token: "ember",
        src: {
          x1: url("assets/instrumentos/gauge-needle-ember.webp"),
          x2: url("assets/instrumentos/gauge-needle-ember@2x.webp"),
        },
      },
    ],
  },
  "counter-body": {
    id: "counter-body",
    group: "instrumentos",
    src: {
      x1: url("assets/instrumentos/counter-body.webp"),
      x2: url("assets/instrumentos/counter-body@2x.webp"),
    },
    width: 384,
    height: 393,
    anchor: {
      x: 0.4125,
      y: 0.525375939849624,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/instrumentos/counter-body.webp"),
          x2: url("assets/instrumentos/counter-body@2x.webp"),
        },
      },
    ],
  },
  caliper: {
    id: "caliper",
    group: "instrumentos",
    src: {
      x1: url("assets/instrumentos/caliper.webp"),
      x2: url("assets/instrumentos/caliper@2x.webp"),
    },
    width: 384,
    height: 194,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/instrumentos/caliper.webp"),
          x2: url("assets/instrumentos/caliper@2x.webp"),
        },
      },
    ],
  },
  "vent-open": {
    id: "vent-open",
    group: "instrumentos",
    src: {
      x1: url("assets/instrumentos/vent-open.webp"),
      x2: url("assets/instrumentos/vent-open@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0.5000999239141682,
      y: 0.5001426595148839,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/instrumentos/vent-open.webp"),
          x2: url("assets/instrumentos/vent-open@2x.webp"),
        },
      },
    ],
    diameter: 0.925449,
  },
  "vent-closed": {
    id: "vent-closed",
    group: "instrumentos",
    src: {
      x1: url("assets/instrumentos/vent-closed.webp"),
      x2: url("assets/instrumentos/vent-closed@2x.webp"),
    },
    width: 256,
    height: 256,
    anchor: {
      x: 0.5009559759345766,
      y: 0.5002650347791169,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/instrumentos/vent-closed.webp"),
          x2: url("assets/instrumentos/vent-closed@2x.webp"),
        },
      },
    ],
    diameter: 0.92543,
  },
  "real-screw": {
    id: "real-screw",
    group: "objetos",
    src: {
      x1: url("assets/objetos/real-screw.webp"),
      x2: url("assets/objetos/real-screw@2x.webp"),
    },
    width: 480,
    height: 340,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/objetos/real-screw.webp"),
          x2: url("assets/objetos/real-screw@2x.webp"),
        },
      },
    ],
  },
  "real-axle": {
    id: "real-axle",
    group: "objetos",
    src: {
      x1: url("assets/objetos/real-axle.webp"),
      x2: url("assets/objetos/real-axle@2x.webp"),
    },
    width: 480,
    height: 295,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/objetos/real-axle.webp"),
          x2: url("assets/objetos/real-axle@2x.webp"),
        },
      },
    ],
  },
  "real-pin": {
    id: "real-pin",
    group: "objetos",
    src: {
      x1: url("assets/objetos/real-pin.webp"),
      x2: url("assets/objetos/real-pin@2x.webp"),
    },
    width: 480,
    height: 412,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/objetos/real-pin.webp"),
          x2: url("assets/objetos/real-pin@2x.webp"),
        },
      },
    ],
  },
  "real-slot": {
    id: "real-slot",
    group: "objetos",
    src: {
      x1: url("assets/objetos/real-slot.webp"),
      x2: url("assets/objetos/real-slot@2x.webp"),
    },
    width: 480,
    height: 324,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/objetos/real-slot.webp"),
          x2: url("assets/objetos/real-slot@2x.webp"),
        },
      },
    ],
  },
  "real-slider": {
    id: "real-slider",
    group: "objetos",
    src: {
      x1: url("assets/objetos/real-slider.webp"),
      x2: url("assets/objetos/real-slider@2x.webp"),
    },
    width: 480,
    height: 366,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/objetos/real-slider.webp"),
          x2: url("assets/objetos/real-slider@2x.webp"),
        },
      },
    ],
  },
  "real-rod": {
    id: "real-rod",
    group: "objetos",
    src: {
      x1: url("assets/objetos/real-rod.webp"),
      x2: url("assets/objetos/real-rod@2x.webp"),
    },
    width: 480,
    height: 456,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/objetos/real-rod.webp"),
          x2: url("assets/objetos/real-rod@2x.webp"),
        },
      },
    ],
  },
  "real-cable": {
    id: "real-cable",
    group: "objetos",
    src: {
      x1: url("assets/objetos/real-cable.webp"),
      x2: url("assets/objetos/real-cable@2x.webp"),
    },
    width: 480,
    height: 361,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/objetos/real-cable.webp"),
          x2: url("assets/objetos/real-cable@2x.webp"),
        },
      },
    ],
  },
  "real-mount": {
    id: "real-mount",
    group: "objetos",
    src: {
      x1: url("assets/objetos/real-mount.webp"),
      x2: url("assets/objetos/real-mount@2x.webp"),
    },
    width: 480,
    height: 396,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/objetos/real-mount.webp"),
          x2: url("assets/objetos/real-mount@2x.webp"),
        },
      },
    ],
  },
  "real-spring": {
    id: "real-spring",
    group: "objetos",
    src: {
      x1: url("assets/objetos/real-spring.webp"),
      x2: url("assets/objetos/real-spring@2x.webp"),
    },
    width: 480,
    height: 277,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/objetos/real-spring.webp"),
          x2: url("assets/objetos/real-spring@2x.webp"),
        },
      },
    ],
  },
  "real-lock": {
    id: "real-lock",
    group: "objetos",
    src: {
      x1: url("assets/objetos/real-lock.webp"),
      x2: url("assets/objetos/real-lock@2x.webp"),
    },
    width: 480,
    height: 331,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/objetos/real-lock.webp"),
          x2: url("assets/objetos/real-lock@2x.webp"),
        },
      },
    ],
  },
  "real-chamber": {
    id: "real-chamber",
    group: "objetos",
    src: {
      x1: url("assets/objetos/real-chamber.webp"),
      x2: url("assets/objetos/real-chamber@2x.webp"),
    },
    width: 480,
    height: 260,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/objetos/real-chamber.webp"),
          x2: url("assets/objetos/real-chamber@2x.webp"),
        },
      },
    ],
  },
  "real-sensor": {
    id: "real-sensor",
    group: "objetos",
    src: {
      x1: url("assets/objetos/real-sensor.webp"),
      x2: url("assets/objetos/real-sensor@2x.webp"),
    },
    width: 480,
    height: 322,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/objetos/real-sensor.webp"),
          x2: url("assets/objetos/real-sensor@2x.webp"),
        },
      },
    ],
  },
  "real-capsule": {
    id: "real-capsule",
    group: "objetos",
    src: {
      x1: url("assets/objetos/real-capsule.webp"),
      x2: url("assets/objetos/real-capsule@2x.webp"),
    },
    width: 480,
    height: 324,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/objetos/real-capsule.webp"),
          x2: url("assets/objetos/real-capsule@2x.webp"),
        },
      },
    ],
  },
  "real-layers": {
    id: "real-layers",
    group: "objetos",
    src: {
      x1: url("assets/objetos/real-layers.webp"),
      x2: url("assets/objetos/real-layers@2x.webp"),
    },
    width: 480,
    height: 312,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/objetos/real-layers.webp"),
          x2: url("assets/objetos/real-layers@2x.webp"),
        },
      },
    ],
  },
  "cover-bench-launcher": {
    id: "cover-bench-launcher",
    group: "capas",
    src: {
      x1: url("assets/capas/cover-bench-launcher.webp"),
      x2: url("assets/capas/cover-bench-launcher@2x.webp"),
    },
    width: 480,
    height: 357,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/capas/cover-bench-launcher.webp"),
          x2: url("assets/capas/cover-bench-launcher@2x.webp"),
        },
      },
    ],
  },
  "cover-ratchet-wheel": {
    id: "cover-ratchet-wheel",
    group: "capas",
    src: {
      x1: url("assets/capas/cover-ratchet-wheel.webp"),
      x2: url("assets/capas/cover-ratchet-wheel@2x.webp"),
    },
    width: 480,
    height: 332,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/capas/cover-ratchet-wheel.webp"),
          x2: url("assets/capas/cover-ratchet-wheel@2x.webp"),
        },
      },
    ],
  },
  "cover-two-pistons": {
    id: "cover-two-pistons",
    group: "capas",
    src: {
      x1: url("assets/capas/cover-two-pistons.webp"),
      x2: url("assets/capas/cover-two-pistons@2x.webp"),
    },
    width: 480,
    height: 326,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/capas/cover-two-pistons.webp"),
          x2: url("assets/capas/cover-two-pistons@2x.webp"),
        },
      },
    ],
  },
  "cover-gear-train": {
    id: "cover-gear-train",
    group: "capas",
    src: {
      x1: url("assets/capas/cover-gear-train.webp"),
      x2: url("assets/capas/cover-gear-train@2x.webp"),
    },
    width: 480,
    height: 326,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/capas/cover-gear-train.webp"),
          x2: url("assets/capas/cover-gear-train@2x.webp"),
        },
      },
    ],
  },
  "cover-crank-rod": {
    id: "cover-crank-rod",
    group: "capas",
    src: {
      x1: url("assets/capas/cover-crank-rod.webp"),
      x2: url("assets/capas/cover-crank-rod@2x.webp"),
    },
    width: 480,
    height: 328,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/capas/cover-crank-rod.webp"),
          x2: url("assets/capas/cover-crank-rod@2x.webp"),
        },
      },
    ],
  },
  "cover-door-latch": {
    id: "cover-door-latch",
    group: "capas",
    src: {
      x1: url("assets/capas/cover-door-latch.webp"),
      x2: url("assets/capas/cover-door-latch@2x.webp"),
    },
    width: 480,
    height: 287,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/capas/cover-door-latch.webp"),
          x2: url("assets/capas/cover-door-latch@2x.webp"),
        },
      },
    ],
  },
  "cover-marble-shooter": {
    id: "cover-marble-shooter",
    group: "capas",
    src: {
      x1: url("assets/capas/cover-marble-shooter.webp"),
      x2: url("assets/capas/cover-marble-shooter@2x.webp"),
    },
    width: 480,
    height: 290,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/capas/cover-marble-shooter.webp"),
          x2: url("assets/capas/cover-marble-shooter@2x.webp"),
        },
      },
    ],
  },
  "cover-blank": {
    id: "cover-blank",
    group: "capas",
    src: {
      x1: url("assets/capas/cover-blank.webp"),
      x2: url("assets/capas/cover-blank@2x.webp"),
    },
    width: 480,
    height: 306,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/capas/cover-blank.webp"),
          x2: url("assets/capas/cover-blank@2x.webp"),
        },
      },
    ],
  },
  "cover-cup-feeder": {
    id: "cover-cup-feeder",
    group: "capas",
    src: {
      x1: url("assets/capas/cover-cup-feeder.webp"),
      x2: url("assets/capas/cover-cup-feeder@2x.webp"),
    },
    width: 480,
    height: 339,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/capas/cover-cup-feeder.webp"),
          x2: url("assets/capas/cover-cup-feeder@2x.webp"),
        },
      },
    ],
  },
  "cover-air-pump": {
    id: "cover-air-pump",
    group: "capas",
    src: {
      x1: url("assets/capas/cover-air-pump.webp"),
      x2: url("assets/capas/cover-air-pump@2x.webp"),
    },
    width: 480,
    height: 310,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/capas/cover-air-pump.webp"),
          x2: url("assets/capas/cover-air-pump@2x.webp"),
        },
      },
    ],
  },
  "cover-escapement": {
    id: "cover-escapement",
    group: "capas",
    src: {
      x1: url("assets/capas/cover-escapement.webp"),
      x2: url("assets/capas/cover-escapement@2x.webp"),
    },
    width: 480,
    height: 442,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/capas/cover-escapement.webp"),
          x2: url("assets/capas/cover-escapement@2x.webp"),
        },
      },
    ],
  },
  "cover-balance-wheel": {
    id: "cover-balance-wheel",
    group: "capas",
    src: {
      x1: url("assets/capas/cover-balance-wheel.webp"),
      x2: url("assets/capas/cover-balance-wheel@2x.webp"),
    },
    width: 480,
    height: 323,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/capas/cover-balance-wheel.webp"),
          x2: url("assets/capas/cover-balance-wheel@2x.webp"),
        },
      },
    ],
  },
  "cover-pin-lock": {
    id: "cover-pin-lock",
    group: "capas",
    src: {
      x1: url("assets/capas/cover-pin-lock.webp"),
      x2: url("assets/capas/cover-pin-lock@2x.webp"),
    },
    width: 480,
    height: 310,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/capas/cover-pin-lock.webp"),
          x2: url("assets/capas/cover-pin-lock@2x.webp"),
        },
      },
    ],
  },
  "cover-catch": {
    id: "cover-catch",
    group: "capas",
    src: {
      x1: url("assets/capas/cover-catch.webp"),
      x2: url("assets/capas/cover-catch@2x.webp"),
    },
    width: 480,
    height: 303,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/capas/cover-catch.webp"),
          x2: url("assets/capas/cover-catch@2x.webp"),
        },
      },
    ],
  },
  "hand-tap": {
    id: "hand-tap",
    group: "maos",
    src: {
      x1: url("assets/maos/hand-tap.webp"),
      x2: url("assets/maos/hand-tap@2x.webp"),
    },
    width: 192,
    height: 150,
    anchor: {
      x: 0.04995102840352596,
      y: 0.74625,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/maos/hand-tap.webp"),
          x2: url("assets/maos/hand-tap@2x.webp"),
        },
      },
    ],
  },
  "hand-hold": {
    id: "hand-hold",
    group: "maos",
    src: {
      x1: url("assets/maos/hand-hold.webp"),
      x2: url("assets/maos/hand-hold@2x.webp"),
    },
    width: 192,
    height: 204,
    anchor: {
      x: 0.1717171717171717,
      y: 0.16144349477682812,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/maos/hand-hold.webp"),
          x2: url("assets/maos/hand-hold@2x.webp"),
        },
      },
    ],
  },
  "hand-drag": {
    id: "hand-drag",
    group: "maos",
    src: {
      x1: url("assets/maos/hand-drag.webp"),
      x2: url("assets/maos/hand-drag@2x.webp"),
    },
    width: 192,
    height: 147,
    anchor: {
      x: 0.13543599257884972,
      y: 0.1694915254237288,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/maos/hand-drag.webp"),
          x2: url("assets/maos/hand-drag@2x.webp"),
        },
      },
    ],
  },
  "hand-pinch": {
    id: "hand-pinch",
    group: "maos",
    src: {
      x1: url("assets/maos/hand-pinch.webp"),
      x2: url("assets/maos/hand-pinch@2x.webp"),
    },
    width: 192,
    height: 184,
    anchor: {
      x: 0.0882936507936508,
      y: 0.31023784901758017,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/maos/hand-pinch.webp"),
          x2: url("assets/maos/hand-pinch@2x.webp"),
        },
      },
    ],
  },
  "hand-two-fingers": {
    id: "hand-two-fingers",
    group: "maos",
    src: {
      x1: url("assets/maos/hand-two-fingers.webp"),
      x2: url("assets/maos/hand-two-fingers@2x.webp"),
    },
    width: 192,
    height: 179,
    anchor: {
      x: 0.12925851703406813,
      y: 0.9559139784946237,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/maos/hand-two-fingers.webp"),
          x2: url("assets/maos/hand-two-fingers@2x.webp"),
        },
      },
    ],
  },
  "hand-pen": {
    id: "hand-pen",
    group: "maos",
    src: {
      x1: url("assets/maos/hand-pen.webp"),
      x2: url("assets/maos/hand-pen@2x.webp"),
    },
    width: 192,
    height: 180,
    anchor: {
      x: 0.12756052141527002,
      y: 0.6985074626865672,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/maos/hand-pen.webp"),
          x2: url("assets/maos/hand-pen@2x.webp"),
        },
      },
    ],
  },
  "drawer-parts": {
    id: "drawer-parts",
    group: "gaveta",
    src: {
      x1: url("assets/gaveta/drawer-parts.webp"),
      x2: url("assets/gaveta/drawer-parts@2x.webp"),
    },
    width: 384,
    height: 303,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/gaveta/drawer-parts.webp"),
          x2: url("assets/gaveta/drawer-parts@2x.webp"),
        },
      },
    ],
  },
  "drawer-cycle": {
    id: "drawer-cycle",
    group: "gaveta",
    src: {
      x1: url("assets/gaveta/drawer-cycle.webp"),
      x2: url("assets/gaveta/drawer-cycle@2x.webp"),
    },
    width: 384,
    height: 344,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/gaveta/drawer-cycle.webp"),
          x2: url("assets/gaveta/drawer-cycle@2x.webp"),
        },
      },
    ],
  },
  "drawer-watch": {
    id: "drawer-watch",
    group: "gaveta",
    src: {
      x1: url("assets/gaveta/drawer-watch.webp"),
      x2: url("assets/gaveta/drawer-watch@2x.webp"),
    },
    width: 384,
    height: 262,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/gaveta/drawer-watch.webp"),
          x2: url("assets/gaveta/drawer-watch@2x.webp"),
        },
      },
    ],
  },
  "drawer-air": {
    id: "drawer-air",
    group: "gaveta",
    src: {
      x1: url("assets/gaveta/drawer-air.webp"),
      x2: url("assets/gaveta/drawer-air@2x.webp"),
    },
    width: 384,
    height: 271,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/gaveta/drawer-air.webp"),
          x2: url("assets/gaveta/drawer-air@2x.webp"),
        },
      },
    ],
  },
  "seal-step": {
    id: "seal-step",
    group: "marcas",
    src: {
      x1: url("assets/marcas/seal-step.webp"),
      x2: url("assets/marcas/seal-step@2x.webp"),
    },
    width: 192,
    height: 191,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/marcas/seal-step.webp"),
          x2: url("assets/marcas/seal-step@2x.webp"),
        },
      },
    ],
  },
  "seal-finished": {
    id: "seal-finished",
    group: "marcas",
    src: {
      x1: url("assets/marcas/seal-finished.webp"),
      x2: url("assets/marcas/seal-finished@2x.webp"),
    },
    width: 192,
    height: 255,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/marcas/seal-finished.webp"),
          x2: url("assets/marcas/seal-finished@2x.webp"),
        },
      },
    ],
  },
  "icon-app": {
    id: "icon-app",
    group: "marcas",
    src: {
      x1: url("assets/marcas/icon-app.webp"),
      x2: url("assets/marcas/icon-app@2x.webp"),
    },
    width: 512,
    height: 664,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/marcas/icon-app.webp"),
          x2: url("assets/marcas/icon-app@2x.webp"),
        },
      },
    ],
  },
  "ornament-divider": {
    id: "ornament-divider",
    group: "marcas",
    src: {
      x1: url("assets/marcas/ornament-divider.webp"),
      x2: url("assets/marcas/ornament-divider@2x.webp"),
    },
    width: 512,
    height: 58,
    anchor: {
      x: 0.5,
      y: 0.5,
    },
    mmPerPx: null,
    repeat: "none",
    tints: [
      {
        token: "ink",
        src: {
          x1: url("assets/marcas/ornament-divider.webp"),
          x2: url("assets/marcas/ornament-divider@2x.webp"),
        },
      },
    ],
  },
} as const satisfies Record<string, Asset>;
export type AssetId = keyof typeof assets;
