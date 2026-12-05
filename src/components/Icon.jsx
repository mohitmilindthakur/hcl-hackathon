const glyphs = {
  home: () => (
    <>
      <path d="M4 10.5 12 4l8 6.5" />
      <path d="M6.5 9.8V20h11V9.8" />
      <path d="M10 20v-5h4v5" />
    </>
  ),
  accounts: () => (
    <>
      <rect x="3" y="6" width="18" height="13" rx="2" />
      <path d="M3 10.5h18" />
      <circle cx="16.5" cy="14.5" r="1" />
    </>
  ),
  transfers: () => (
    <>
      <path d="M4 8h12" />
      <path d="m13 5 4 3-4 3" />
      <path d="M20 16H8" />
      <path d="m11 13-4 3 4 3" />
    </>
  ),
  people: () => (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 19.2a5.5 5.5 0 0 1 11 0" />
      <circle cx="17.2" cy="9" r="2.2" />
      <path d="M16 19.2a4.4 4.4 0 0 1 4.8-3.6" />
    </>
  ),
  card: () => (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 9.5h18" />
      <path d="M7 15h4" />
    </>
  ),
  file: () => (
    <>
      <path d="M7 3.5h7l5 5V20.5H7z" />
      <path d="M14 3.5V8.5h5" />
      <path d="M10 13h6" />
      <path d="M10 16.5h4" />
    </>
  ),
  bell: () => (
    <>
      <path d="M6 16V10a6 6 0 1 1 12 0v6l1.4 2H4.6z" />
      <path d="M10 19.5a2 2 0 0 0 4 0" />
    </>
  ),
  menu: () => (
    <>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </>
  ),
  user: () => (
    <>
      <circle cx="12" cy="8" r="3.1" />
      <path d="M5.2 19.2c1.15-3 3.5-4.5 6.8-4.5s5.65 1.5 6.8 4.5" />
    </>
  ),
};

export default function Icon({ name, size = 20 }) {
  const Glyph = glyphs[name];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {Glyph ? <Glyph /> : null}
    </svg>
  );
}
