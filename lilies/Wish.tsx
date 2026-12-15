"use client";

import { useEffect, useMemo, useRef, useState } from "react";

/**
 * The wish, written out a few letters at a time, the way the plates are
 * drawn: nothing until it is reached, then steadily, without hurrying.
 *
 * The unwritten remainder is already set, in clear ink, so the paragraph
 * never reflows as it fills in. Tap it to have it all at once.
 */
export default function Wish({ paragraphs }: { paragraphs: string[] }) {
  const all = paragraphs;
  const toks = useMemo(() => all.map((t) => t.match(/\s*\S{1,4}/g) ?? []), [all]);
  const starts = useMemo(() => {
    let n = 0;
    return toks.map((t) => {
      const s = n;
      n += t.length;
      return s;
    });
  }, [toks]);
  const total = toks.reduce((n, t) => n + t.length, 0);

  const first = useRef<HTMLParagraphElement>(null);
  const [started, setStarted] = useState(false);
  const [n, setN] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(total);
      return;
    }
    const el = first.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setStarted(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -15% 0px", threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [total]);

  useEffect(() => {
    if (!started || n >= total) return;
    // 100 tokens a second, evenly: fast, but still visibly streaming
    const t = setTimeout(() => setN(n + 1), n === 0 ? 300 : 10);
    return () => clearTimeout(t);
  }, [started, n, total]);

  const writing = started && n < total;
  // The caret sits in the last paragraph that has begun.
  let at = 0;
  starts.forEach((s, i) => {
    if (n > s) at = i;
  });

  return (
    <>
      {all.map((_, i) => {
        const shown = Math.max(0, Math.min(toks[i].length, n - starts[i]));
        const cls = i === 0 ? "lead wish" : "wish";
        return (
          <p
            key={i}
            ref={i === 0 ? first : undefined}
            className={cls}
            onClick={() => setN(total)}
          >
            {toks[i].slice(0, shown).map((t, k) => (
              <span className="wish-tok" key={k}>
                {t}
              </span>
            ))}
            {writing && i === at && <span className="wish-caret" aria-hidden="true" />}
            <span className="wish-off">{toks[i].slice(shown).join("")}</span>
          </p>
        );
      })}
    </>
  );
}
