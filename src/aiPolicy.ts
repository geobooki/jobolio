// Server only. Confirm data sharing is disabled for the API project before enabling live traffic.
export function liveEnabled() {
  return (
    process.env.AI_MODE === "live" &&
    process.env.OPENAI_DATA_SHARING_DISABLED_CONFIRMED === "true"
  );
}
