import { EXPLAIN } from "@/editor/explain";
import { useUiStore } from "@/editor/useUiStore";
import { AssetImg } from "./AssetImg";
import { ExplainArt } from "./ExplainArt";
import { Sheet } from "./Sheet";

/** Cartão "o que é" da ligação escolhida: a animação, até três frases e o objeto do dia a dia. */
export function ExplainCard() {
  const kind = useUiStore((s) => s.explain);
  const close = useUiStore((s) => s.setExplain);
  if (!kind) return null;
  const e = EXPLAIN[kind];
  return (
    <Sheet title={`O que é: ${e.title}`} side="menu" className="sheet--explain" onClose={() => close(null)}>
      <div className="explain" data-kind={kind}>
        <ExplainArt kind={kind} />
        {e.text.map((t) => (
          <p key={t} className="explain__text">
            {t}
          </p>
        ))}
        <AssetImg id={e.object} className="explain__object" />
      </div>
    </Sheet>
  );
}
