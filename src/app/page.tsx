import Workspace from "../Workspace";
export default function Home() {
  return <Workspace live={process.env.AI_MODE === "live"} />;
}
