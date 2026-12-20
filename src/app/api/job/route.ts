import { parsePosting, postingURL } from "./posting";
export async function POST(request: Request) {
  try {
    const input = await request.text();
    if (input.length > 2048) throw Error();
    const url = postingURL(input.trim());
    const response = await fetch(url, {
      redirect: "error",
      signal: AbortSignal.timeout(8000),
      headers: { Accept: "text/html" },
      next: { revalidate: 600 },
    });
    if (
      !response.ok ||
      !response.headers.get("content-type")?.includes("text/html") ||
      !response.body
    )
      throw Error();
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let html = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      html += decoder.decode(value, { stream: true });
      if (html.length > 2500000) {
        await reader.cancel();
        throw Error();
      }
    }
    return Response.json({ ...parsePosting(html + decoder.decode()), url });
  } catch {
    return Response.json({ error: "unavailable" }, { status: 422 });
  }
}
