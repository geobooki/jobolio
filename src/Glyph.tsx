const paths = [
  "M3 11 12 3l9 8v8q0 2-2 2H5q-2 0-2-2ZM8 14h8v3a4 4 0 0 1-8 0Z",
  "M4 6h16v14H4zM7 3h10M8 10h8m-4 0v4a2 2 0 0 1-4 0m7 2h1",
  "M4 4h12a5 5 0 0 1 5 5v3a5 5 0 0 1-5 5h-3l-5 4v-4H7a4 4 0 0 1-4-4V5Zm4 6v2m4-5v7m4-5v2",
  "M4 5h8v4a4 4 0 0 1-4 4H4zM20 19h-8v-4a4 4 0 0 1 4-4h4zM16 4h4v3M8 20H4v-3",
  "M4 3h11l5 5v13H4ZM14 3v6h6M8 9h2m-2 4h8m-8 4h5",
  "M3 7h4m6 0h8M3 17h9m6 0h3M7 7a3 3 0 1 1 6 0 3 3 0 1 1-6 0m5 10a3 3 0 1 1 6 0 3 3 0 1 1-6 0",
  "M4 3h16v18H4zM9 10a3 3 0 1 1 6 0 3 3 0 1 1-6 0m-2 8q5-6 10 0",
  "M4 18c0-8 5-13 14-13 0 9-5 14-14 13Zm0 0 8-7m5 5v6m-3-3h6",
];
export function Glyph({ index }: { index: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={paths[index]} />
    </svg>
  );
}
