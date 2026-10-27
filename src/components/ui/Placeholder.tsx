/** Renders text, highlighting any "[Add …]" markers so editors can spot missing content. */
export function Txt({ children }: { children: string }) {
  const parts = children.split(/(\[[^\]]+\])/g);
  return (
    <>
      {parts.map((part, i) =>
        /^\[.+\]$/.test(part) ? (
          <span key={i} className="placeholder-text">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}
