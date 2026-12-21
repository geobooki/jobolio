import type { Data } from "./model";
const hidden = "[MASKED]";
export function mask(text: string, profile?: Data["profile"]) {
  let value = text
    .normalize("NFKC")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/https?:\/\/[^\s]+|www\.[^\s]+/gi, hidden)
    .replace(/[^\s@<>,;:]{1,128}@[a-z0-9.-]+\.[a-z]{2,}/gi, hidden)
    .replace(
      /(?:^|[ \t|,])(?:성명|이름|지원자명|생년월일|주소|거주지|여권번호|계좌번호|(?:full )?name|date of birth|dob|address|passport)(?:[ \t]*[:：][ \t]*|[ \t]+)[^|\n\r]+/gim,
      " " + hidden,
    )
    .replace(
      /(?<!\d)(?:\d{6}[ -]?[1-8]\d{6}|[0-9]{3}-[0-9]{2}-[0-9]{4}|(?:\d[ -]?){15,18}\d)(?!\d)/g,
      hidden,
    )
    .replace(
      /(?<!\d)(?:(?:\+?82[ .-]?(?:\(0\))?|0)(?:1[016789]|2|[3-6]\d|70)[ .-]?\d{3,4}[ .-]?\d{4}|(?:\+?1[ .-]?)?\(?\d{3}\)?[ .-]?\d{3}[ .-]?\d{4}|\+\d{1,3}(?:[ .-]?\d){8,12})(?!\d)/g,
      hidden,
    );
  for (const field of [
    profile?.english,
    profile?.name,
    profile?.email,
    profile?.phone,
    profile?.portfolio,
  ]) {
    const literal = field?.normalize("NFKC").trim();
    if (literal && literal.length >= 2)
      value = value.replace(
        new RegExp(literal.replace(/[.*+?^$()|[\]\\]/g, "\\$&"), "gi"),
        hidden,
      );
  }
  return value;
}
