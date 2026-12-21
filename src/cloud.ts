import { safeRequest } from "./aiInput";
import { createClient } from "@supabase/supabase-js";
import { schema, type Data } from "./model";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
  key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const cloud = url && key ? createClient(url, key) : null;
export async function backup(data?: Data) {
  if (!cloud) throw Error();
  const user = (await cloud.auth.getUser()).data.user;
  if (!user) throw Error();
  const table = cloud.from("workspaces");
  if (data) {
    await table.upsert({ owner: user.id, data }).throwOnError();
    return;
  }
  const result = await table
    .select("data")
    .eq("owner", user.id)
    .single()
    .throwOnError();
  return schema.parse(result.data.data);
}
export async function generate(
  task: string,
  input: unknown,
  profile?: Data["profile"],
) {
  const parsed = safeRequest({ task, input }, profile);
  if (!parsed.success) throw Error();
  const token = (await cloud?.auth.getSession())?.data.session?.access_token;
  if (!token) throw Error();
  const r = await fetch("/api/ai", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(parsed.data),
  });
  if (!r.ok) throw Error();
  return await r.text();
}
