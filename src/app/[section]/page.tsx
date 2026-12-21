import { liveEnabled } from "../../aiPolicy";
import { routes } from "../../routes";
import Workspace from "../../Workspace";
export const dynamicParams = false;
export function generateStaticParams() {
  return routes.slice(1).map((path) => ({ section: path.slice(1) }));
}
export default async function Section({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  return (
    <Workspace initial={routes.indexOf("/" + section)} live={liveEnabled()} />
  );
}
