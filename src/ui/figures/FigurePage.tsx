import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useUiStore } from "@/editor/useUiStore";
import { findFigure } from "@/figures/catalog";
import { soundsBetween, stageAt } from "@/figures/timeline";
import type { FigureView } from "@/figures/view";
import { sound, useSoundPrefs } from "@/sound";
import { Icon } from "../icons";
import { useMedia } from "../useMedia";
import { useSafeArea } from "../useSafeArea";
import { FigureCanvas, type Look, type Region } from "./FigureCanvas";
import { Curves } from "./Curves";
import { Player, SPEEDS, nextSpeed } from "./player";
import { Ruler } from "./Ruler";
import { Spread } from "./spread";
import { Spreader } from "./Spreader";
import "./figures.css";

const TALL = "(orientation: portrait) and (max-width: 820px)";
const WIDE = "(min-width: 1100px) and (min-height: 600px)";
const REDUCED = "(prefers-reduced-motion: reduce)";

const LOOKS: readonly { id: Look; name: string }[] = [
  { id: "cut", name: "Corte" },
  { id: "out", name: "Por fora" },
  { id: "apart", name: "Explodida" },
];

/** Volta ao menu, na aba de onde a pessoa veio. */
function leave() {
  const ui = useUiStore.getState();
  ui.setMainTab("figures");
  ui.setSheet("main");
  window.location.hash = "";
}

export default function FigurePage({ id }: { id: string }) {
  const view = findFigure(id);
  if (!view)
    return (
      <div className="route-missing">
        <p>Esta figura não existe.</p>
        <button type="button" className="btn btn--outline" onClick={leave}>
          Por dentro
        </button>
      </div>
    );
  return <FigureScreen key={id} view={view} />;
}

function FigureScreen({ view }: { view: FigureView }) {
  const { figure } = view;
  const uid = useId();
  const tall = useMedia(TALL);
  const wide = useMedia(WIDE);
  const reduced = useMedia(REDUCED);
  const safe = useSafeArea();
  const [player] = useState(() => new Player(figure.duration));
  const { playing, speed } = useSyncExternalStore(player.subscribe, player.snapshot);
  const [stage, setStage] = useState(0);
  const [menu, setMenu] = useState(false);
  const [about, setAbout] = useState(false);
  const [forces, setForces] = useState(false);
  const [curves, setCurves] = useState(true);
  const effects = useSoundPrefs((s) => s.prefs.effects);
  const [spread] = useState(() => new Spread());
  const [look, setLook] = useState<Look>("cut");
  const apart = look === "apart";
  // ligados na Explodida, opcionais no Corte
  const [numbersCut, setNumbersCut] = useState(false);
  const [numbersApart, setNumbersApart] = useState(true);
  const numbers = look === "cut" ? numbersCut : apart && numbersApart;
  const [picked, setPicked] = useState<string | null>(null);

  const change = (to: Look) => {
    if (to === look) return;
    setLook(to);
    if (to === "out") setPicked(null);
  };

  useEffect(() => player.onFrame((t) => setStage(stageAt(figure, t))), [player, figure]);

  // abre tocando em Devagar; com movimento reduzido, parada na etapa 1
  useEffect(() => {
    (window as unknown as { __IL_FIGURE__?: Player }).__IL_FIGURE__ = player;
    if (!window.matchMedia(REDUCED).matches) player.play();
    const away = () => document.visibilityState === "hidden" && player.pause();
    document.addEventListener("visibilitychange", away);
    return () => {
      document.removeEventListener("visibilitychange", away);
      player.stop();
    };
  }, [player]);

  // os sons do roteiro: só tocando para a frente, e nunca no Rápido
  useEffect(() => {
    player.listen((from, to, at) => {
      if (at === "fast") return;
      for (const e of soundsBetween(figure, from, to)) {
        if (!e.sfx) continue;
        sound.play(e.sfx, { gain: e.gain ?? 1 });
      }
    });
    return () => player.listen(null);
  }, [player, figure]);

  const goStage = (dir: -1 | 1) => {
    const t = player.t;
    const i = stageAt(figure, t);
    const here = figure.stages[i]?.start ?? 0;
    const n = figure.stages.length;
    const to = dir > 0 ? (i + 1) % n : t - here > 0.25 ? i : (i - 1 + n) % n;
    player.go(figure.stages[to]?.start ?? 0, reduced);
  };

  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    keys.current = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const el = e.target as HTMLElement;
      const button = el.closest("button, input, [role=menuitemcheckbox]");
      if (e.key === "Escape") {
        if (about) setAbout(false);
        else if (menu) setMenu(false);
        else if (picked) setPicked(null);
        else return;
      } else if (apart)
        return; // parada na etapa 1
      else if (e.key === " ") {
        if (button) return; // o espaço já aciona o botão em foco
        player.toggle();
      } else if (el.closest("input")) return;
      else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        const dir = e.key === "ArrowRight" ? 1 : -1;
        if (e.shiftKey) goStage(dir);
        else {
          player.pause();
          player.seek(player.t + dir * 0.1);
        }
      } else if (e.key === "Home" || e.key === "End") {
        player.pause();
        player.seek(e.key === "Home" ? 0 : figure.duration);
      } else return;
      e.preventDefault();
    };
  });
  useEffect(() => {
    const on = (e: KeyboardEvent) => keys.current(e);
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);

  const region = useMemo<Region>(() => {
    if (tall && apart) return { left: 34, right: 42, top: 30, bottom: 30 };
    if (tall) return { left: 18, right: 18, top: 18, bottom: 18 };
    if (wide) return { left: 90, right: 90, top: 76, bottom: 150 };
    return { left: 20 + safe.left, right: 20 + safe.right, top: 62, bottom: 60 + safe.bottom };
  }, [tall, wide, safe, apart]);

  const now = figure.stages[stage];
  const part = figure.parts.find((p) => p.id === picked);
  const text = (
    <div className="figp__text" aria-live={part || !playing ? "polite" : "off"}>
      <h2 className={`figp__stagename${part ? " figp__stagename--part" : ""}`}>
        {(part || !apart) && <span className="figp__n">{part ? part.number : stage + 1}</span>}
        {part ? part.name : apart ? "Vista explodida" : now?.title}
      </h2>
      <p className="figp__words">
        {part ? part.text : apart ? "Toque numa peça para saber o que ela faz." : now?.text}
      </p>
    </div>
  );

  const speedName = SPEEDS.find((s) => s.id === speed)?.name;
  const looks = (
    <div className="figp__looks" role="group" aria-label="Vista">
      {LOOKS.map((l) => (
        <button
          key={l.id}
          type="button"
          className="figp__look"
          aria-pressed={look === l.id}
          onClick={() => change(l.id)}
        >
          {l.name}
        </button>
      ))}
    </div>
  );
  const controls = apart ? (
    <div className="figp__controls" role="group" aria-label="Afastamento">
      <span className="figp__end">Montada</span>
      <Spreader spread={spread} />
      <span className="figp__end">Afastada</span>
    </div>
  ) : (
    <div className="figp__controls" role="group" aria-label="Andamento">
      <button
        type="button"
        className="tool"
        aria-label={playing ? "Pausar" : "Tocar"}
        title={playing ? "Pausar" : "Tocar"}
        onClick={player.toggle}
      >
        <Icon name={playing ? "pause" : "play"} uid={`${uid}p`} />
      </button>
      <button
        type="button"
        className="tool figp__prev"
        aria-label="Etapa anterior"
        title="Etapa anterior"
        onClick={() => goStage(-1)}
      >
        <Icon name="step" uid={`${uid}a`} />
      </button>
      <button
        type="button"
        className="tool"
        aria-label="Próxima etapa"
        title="Próxima etapa"
        onClick={() => goStage(1)}
      >
        <Icon name="step" uid={`${uid}s`} />
      </button>
      {wide ? (
        <div className="figp__speeds" role="group" aria-label="Velocidade">
          {SPEEDS.map((s) => (
            <button
              key={s.id}
              type="button"
              className="simctl__speed"
              aria-pressed={speed === s.id}
              onClick={() => player.setSpeed(s.id)}
            >
              {s.name}
            </button>
          ))}
        </div>
      ) : (
        <button
          type="button"
          className="simctl__speed figp__speed"
          aria-label={`Velocidade: ${speedName}; toque para trocar`}
          onClick={() => player.setSpeed(nextSpeed(speed))}
        >
          {speedName}
        </button>
      )}
      <Ruler figure={figure} player={player} />
    </div>
  );

  return (
    <main className="figp" data-look={look} data-layout={tall ? "tall" : wide ? "wide" : "flat"}>
      <FigureCanvas
        view={view}
        player={player}
        spread={spread}
        region={region}
        look={look}
        forces={forces && look === "cut"}
        numbers={numbers}
        picked={picked}
        onPick={setPicked}
        reduced={reduced}
      />
      <header className="figp__top">
        <button type="button" className="figp__back" onClick={leave}>
          <span aria-hidden="true">‹</span> Por dentro
        </button>
        <h1 className="figp__title">{figure.title}</h1>
        <div className="figp__right">
          {!tall && looks}
          <button
            type="button"
            className="tool figp__more"
            aria-label="Mais"
            aria-haspopup="menu"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <path d="M5 11h2v2H5zM11 11h2v2h-2zM17 11h2v2h-2z" fill="currentColor" />
            </svg>
          </button>
        </div>
      </header>
      {tall && looks}
      {text}
      {!apart && <Curves figure={figure} player={player} open={curves} onToggle={() => setCurves(!curves)} />}
      {controls}
      {menu && (
        <>
          <div className="figp__veil" onPointerDown={() => setMenu(false)} />
          <div className="figmenu" role="menu" aria-label="Opções da figura">
            <Check
              label="Forças"
              on={forces && look === "cut"}
              off={look !== "cut"}
              onClick={() => setForces(!forces)}
            />
            <Check label="Curvas" on={curves && !apart} off={apart} onClick={() => setCurves(!curves)} />
            <Check
              label="Números"
              on={numbers}
              off={look === "out"}
              onClick={() => (apart ? setNumbersApart(!numbersApart) : setNumbersCut(!numbersCut))}
            />
            <Check
              label="Som"
              on={effects}
              onClick={() => useSoundPrefs.getState().setPrefs({ effects: !effects })}
            />
            <button
              type="button"
              role="menuitem"
              className="figmenu__item"
              onClick={() => {
                setMenu(false);
                setAbout(true);
              }}
            >
              Sobre esta figura
            </button>
          </div>
        </>
      )}
      {about && (
        <>
          <div className="figp__veil figp__veil--dark" onPointerDown={() => setAbout(false)} />
          <section className="figabout" role="dialog" aria-label="Sobre esta figura">
            <header className="figabout__head">
              <h2 className="figabout__title">Sobre esta figura</h2>
              <button type="button" className="iconbtn" aria-label="Fechar" onClick={() => setAbout(false)}>
                <Icon name="close" uid={`${uid}x`} />
              </button>
            </header>
            <p>{figure.about}</p>
          </section>
        </>
      )}
    </main>
  );
}

/** Linha do ⋯ que liga e desliga. */
function Check({
  label,
  on,
  off,
  onClick,
}: {
  label: string;
  on: boolean;
  /** não vale na vista atual */
  off?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="menuitemcheckbox"
      aria-checked={on}
      disabled={off}
      className="figmenu__item"
      onClick={onClick}
    >
      <span className="figmenu__box" aria-hidden="true">
        {on && (
          <svg viewBox="0 0 16 16" width="16" height="16">
            <path d="M3 8.5L6.5 12L13 4" fill="none" stroke="currentColor" strokeWidth="1.8" />
          </svg>
        )}
      </span>
      {label}
    </button>
  );
}
