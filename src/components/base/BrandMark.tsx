/**
 * Símbolo do GeoSUS: pino de mapa com a cruz de saúde, na cor da marca.
 *
 * Exemplo: <BrandMark size={28} />
 */
export function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path
        d="M16 2C9.9 2 5 6.8 5 12.8c0 7.6 9.3 16.3 10.1 17a1.3 1.3 0 0 0 1.8 0C17.7 29.1 27 20.4 27 12.8 27 6.8 22.1 2 16 2Z"
        fill="var(--brand)"
      />
      <path d="M14.2 7.6h3.6v3.9h3.9v3.6h-3.9V19h-3.6v-3.9h-3.9v-3.6h3.9V7.6Z" fill="var(--brand-fg)" />
    </svg>
  );
}
