import { z } from "zod";
import { mask } from "./privacy";
import type { Data } from "./model";

export function safeRequest(value: unknown, profile?: Data["profile"]) {
  const text = z.string().transform((s) => mask(s, profile));
  const experience = z.object({
    title: text,
    organization: text.optional(),
    position: text.optional(),
    start: text.optional(),
    end: text.optional(),
    ongoing: z.boolean().optional(),
    notes: text,
    skills: text,
    answers: z.array(text),
    prompts: z.array(text).optional(),
  });
  const common = { preferencesOnly: text, language: text };
  return z
    .discriminatedUnion("task", [
      z.object({
        task: z.literal("ask"),
        input: z.object({ ...common, edit: experience, focus: text }),
      }),
      z.object({
        task: z.literal("write"),
        input: z.object({
          ...common,
          question: text,
          job: text,
          title: text,
          kind: text,
          market: text,
          experiences: z.array(experience),
        }),
      }),
    ])
    .safeParse(value);
}
