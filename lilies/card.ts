/**
 * The text of one person's card, if this page has one.
 *
 * A personal page carries its letter as JSON in <script id="wish-card">,
 * written by pages/build.py from data/pages-v5.json. The original page has
 * none and keeps the letter in lilies.ts.
 */
export type Card = {
  lang: "vi" | "en";
  title: string;
  subtitle: string;
  paragraphs: string[];
  closing: string[];
  caption: string;
  /** Which plant grows under the letter. Lilies unless it says otherwise. */
  plant?: "tree";
};

export function readCard(): Card | undefined {
  if (typeof document === "undefined") return undefined;
  const el = document.getElementById("wish-card");
  if (!el?.textContent) return undefined;
  try { return JSON.parse(el.textContent) as Card; } catch { return undefined; }
}
