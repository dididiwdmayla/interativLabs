import { assets, type AssetId } from "@/assets/registry";

/**
 * Gravura do registry numa tela da interface: 1x/2x, carregada só quando
 * entra na vista, com o espaço reservado pela proporção. Decorativa: o texto
 * ao lado já diz o que é.
 */
export function AssetImg({ id, className }: { id: AssetId; className?: string }) {
  const a = assets[id];
  return (
    <img
      className={className}
      src={a.src.x1}
      srcSet={`${a.src.x1} 1x, ${a.src.x2} 2x`}
      width={a.width}
      height={a.height}
      loading="lazy"
      decoding="async"
      alt=""
    />
  );
}
