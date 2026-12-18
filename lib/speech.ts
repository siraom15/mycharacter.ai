/**
 * Cut a text into short pieces to read one after another: Chrome goes silent in the middle of a
 * long one. Cuts after a sentence, else at a space (Thai has no full stops), else at the limit.
 */
export function speechPieces(text: string, max = 180): string[] {
  const pieces: string[] = [];
  let rest = text.replace(/\s+/g, " ").trim();
  while (rest.length > max) {
    const head = rest.slice(0, max);
    const sentence = Math.max(...[". ", "! ", "? ", "。"].map((end) => head.lastIndexOf(end)));
    let cut = sentence > 40 ? sentence + 1 : head.lastIndexOf(" ");
    if (cut < 1) {
      cut = max;
      // Never part a letter from the vowel or tone mark that sits on it.
      while (cut > 1 && /[\p{M}\uDC00-\uDFFF]/u.test(rest[cut])) cut--;
    }
    pieces.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest) pieces.push(rest);
  return pieces;
}

/** The language to read a text in. */
export const speechLang = (text: string) => (/[\u0E00-\u0E7F]/.test(text) ? "th-TH" : "en-US");
