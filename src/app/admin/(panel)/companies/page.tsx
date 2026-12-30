import { pages } from "@/server/pages";
import { PageEditor } from "../pages/PageEditor";

export const metadata = { title: pages().companies.title };

export default function Companies() {
  return <PageEditor id="companies" page={pages().companies} />;
}
