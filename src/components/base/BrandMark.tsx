/** Pin com cruz branca. Mesmo desenho de public/icons/geosus-mark.svg. */
export function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M16 2C9.9 2 5 6.8 5 12.8c0 7.6 9.3 16.3 10.1 17a1.3 1.3 0 0 0 1.8 0C17.7 29.1 27 20.4 27 12.8 27 6.8 22.1 2 16 2Z"
        fill="#ffffff"
      />
      <path
        d="M14.2 7.5h3.6v4.7h4.7v3.6h-4.7v4.7h-3.6v-4.7H9.5v-3.6h4.7V7.5Z"
        fill="#164a68"
      />
    </svg>
  );
}
