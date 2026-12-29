import { EjoLoader } from "@/components/ejo/EjoLoader";
import { platform } from "@/server/platform";

export default function Loading() {
  return <EjoLoader name={platform().name} />;
}
