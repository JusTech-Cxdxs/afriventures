import { HexLoader } from "@/components/admin/HexLoader";
import { credit } from "@/server/credit";

export default function Loading() {
  return <HexLoader label="Loading" credit={credit()} />;
}
