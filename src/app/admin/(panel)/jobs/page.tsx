import { pages } from "@/server/pages";
import { PageEditor } from "../pages/PageEditor";

export const metadata = { title: pages().jobs.title };

export default function Jobs() {
  return <PageEditor id="jobs" page={pages().jobs} />;
}
