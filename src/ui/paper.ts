import { assets } from "@/assets/registry";

/** O papel da prancha: o fundo do palco e das figuras de "Por dentro". */
export function paperStyle(): React.CSSProperties {
  const a = assets["paper-stage"];
  return {
    backgroundImage: `image-set(url("${a.src.x1}") 1x, url("${a.src.x2}") 2x)`,
    backgroundSize: `${a.width}px ${a.height}px`,
  };
}
