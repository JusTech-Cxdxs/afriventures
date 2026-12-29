import { pages } from "@/server/pages";
import { PageEditor } from "../pages/PageEditor";

export const metadata = { title: pages().logos.title };

export default function Logos() {
  return <PageEditor id="logos" page={pages().logos} />;
}
