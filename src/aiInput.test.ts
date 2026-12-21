import { expect, test, vi, afterEach } from "vitest";
import { safeRequest } from "./aiInput";
import { liveEnabled } from "./aiPolicy";
import { POST } from "./app/api/ai/route";
const profile = {
  name: "김예시",
  english: "Example Kim",
  phone: "",
  portfolio: "",
  email: "",
  education: "",
  years: "",
  certificates: "",
  languages: "",
  permit: "",
};
const experience = {
  id: "privateId",
  title: "김예시 개발",
  notes: "010-2345-6789",
  answers: ["Example Kim 30%"],
  skills: "SQL",
  prompts: ["x@example.org"],
};
const common = { preferencesOnly: "개발", language: "ko", profile };
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
test("인터뷰와 초안의 중첩 값 마스킹 및 불필요한 필드 제거", () => {
  for (const request of [
    { task: "ask", input: { ...common, edit: experience, focus: "김예시" } },
    {
      task: "write",
      input: {
        ...common,
        experiences: [experience],
        job: "010-2345-6789",
        title: "Example Kim",
        kind: "Resume",
        market: "KR",
        question: "x@example.org",
      },
    },
  ]) {
    const parsed = safeRequest(request, profile);
    expect(parsed.success).toBe(true);
    const body = JSON.stringify(parsed.data);
    expect(body).not.toMatch(/김예시|Example Kim|010-2345|@|privateId|profile/);
    expect(body).toContain("30%");
    expect(safeRequest(parsed.data).data).toEqual(parsed.data);
  }
});
test("공유 중단 확인이 없으면 실시간 요청 차단", async () => {
  vi.stubEnv("AI_MODE", "live");
  vi.stubEnv("OPENAI_DATA_SHARING_DISABLED_CONFIRMED", undefined);
  const send = vi.fn();
  vi.stubGlobal("fetch", send);
  expect(liveEnabled()).toBe(false);
  expect(
    (await POST(new Request("https://example.org/api/ai", { method: "POST" })))
      .status,
  ).toBe(503);
  expect(send).not.toHaveBeenCalled();
  vi.stubEnv("OPENAI_DATA_SHARING_DISABLED_CONFIRMED", "true");
  expect(liveEnabled()).toBe(true);
});
test("직접 API 호출에도 마스킹과 저장 비활성화를 적용한다", async () => {
  for (const [key, value] of Object.entries({
    AI_MODE: "live",
    OPENAI_DATA_SHARING_DISABLED_CONFIRMED: "true",
    OPENAI_API_KEY: "fake",
    NEXT_PUBLIC_SUPABASE_URL: "https://example.org",
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "fake",
    AI_USER_ID: "owner",
  }))
    vi.stubEnv(key, value);
  const send = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ id: "owner" }))
    .mockResolvedValueOnce(
      Response.json({
        status: "completed",
        output: [{ type: "message", content: [{ text: "질문" }] }],
      }),
    );
  vi.stubGlobal("fetch", send);
  const response = await POST(
    new Request("https://example.org/api/ai", {
      method: "POST",
      headers: { authorization: "Bearer test" },
      body: JSON.stringify({
        task: "ask",
        input: {
          ...common,
          edit: { ...experience, title: "개발", answers: ["성과 30%"] },
          focus: "010-2345-6789",
        },
      }),
    }),
  );
  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toBe("no-store");
  const payload = JSON.parse(send.mock.calls[1][1].body);
  expect(payload.store).toBe(false);
  expect(payload.input).not.toMatch(/010-2345|@|privateId|profile/);
  expect(payload.input).toContain("[MASKED]");
});
