import { pages } from "@/server/pages";
import { PageEditor } from "../pages/PageEditor";

export const metadata = { title: pages().menus.title };

export default function Menus() {
  return <PageEditor id="menus" page={pages().menus} />;
}
