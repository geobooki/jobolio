import { liveEnabled } from "../aiPolicy";
import Workspace from "../Workspace";
export default function Home() {
  return <Workspace live={liveEnabled()} />;
}
