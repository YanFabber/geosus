/**
 * Símbolo do GeoSUS: pino navy, cruz branca e folha verde (Figma, "02 · Identidade visual").
 * Mesmo desenho de public/icons/geosus-mark.svg e src/app/icon.svg.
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
      <path
        d="M17.5 2.1A11 11 0 0 1 27 12.2c-1.4.2-5.8-2.4-7.4-4.8-1.2-1.8-1.7-3.5-2.1-5.3Z"
        fill="var(--brand-leaf)"
        stroke="var(--brand-fg)"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      <path d="M13.2 8.6h3.6v4.7h4.7v3.6h-4.7v4.7h-3.6v-4.7H8.5v-3.6h4.7V8.6Z" fill="var(--brand-fg)" />
    </svg>
  );
}
