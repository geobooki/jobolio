import { load } from "cheerio";
export function postingURL(input: string) {
  const u = new URL(input);
  if (u.protocol !== "https:" || u.username || u.password || u.port)
    throw Error();
  const path = u.pathname.replace(/\/$/, "");
  const host = u.hostname.replace(/^www\./, "");
  if (host === "wanted.co.kr" && /^\/wd\/\d+$/.test(path))
    return "https://www.wanted.co.kr" + path;
  if (host === "jobkorea.co.kr" && /^\/Recruit\/GI_Read\/\d+$/i.test(path))
    return (
      "https://www.jobkorea.co.kr/Recruit/GI_Read/" + path.split("/").pop()
    );
  if (
    host === "saramin.co.kr" &&
    ["/zf_user/jobs/relay/view", "/zf_user/jobs/view"].includes(path) &&
    /^\d+$/.test(u.searchParams.get("rec_idx") || "")
  )
    return (
      "https://www.saramin.co.kr/zf_user/jobs/relay/view?rec_idx=" +
      u.searchParams.get("rec_idx")
    );
  throw Error();
}
export function parsePosting(html: string) {
  const $ = load(html);
  const plain = (s: string) =>
    load(s.replace(/<\/?(?:br|li|div|p|h[1-6])\b[^>]*>/gi, "\n"))
      .text()
      .replace(/[ \t]+/g, " ")
      .replace(/\n\s*\n/g, "\n")
      .trim();
  for (const node of $('script[type="application/ld+json"]').toArray()) {
    try {
      const obj = JSON.parse($(node).text());
      for (const x of [obj].flat().flatMap((x) => x?.["@graph"] ?? [x])) {
        if (![x?.["@type"]].flat().includes("JobPosting")) continue;
        const title = [x.hiringOrganization?.name, x.title]
          .filter((v) => typeof v === "string")
          .join(" · ");
        const job = [
          x.description,
          x.responsibilities,
          x.qualifications,
          x.skills,
        ]
          .filter((v) => typeof v === "string")
          .map(plain)
          .join("\n");
        if (title && job)
          return { title: title.slice(0, 240), job: job.slice(0, 18000) };
      }
    } catch {
      continue;
    }
  }
  const title =
    $('meta[property="og:title"]').attr("content") || $("h1").first().text();
  const job = $('meta[property="og:description"]').attr("content");
  if (title && job && job.trim().length > 60)
    return {
      title: title.trim().slice(0, 240),
      job: plain(job).slice(0, 18000),
      partial: true,
    };
  throw Error();
}
