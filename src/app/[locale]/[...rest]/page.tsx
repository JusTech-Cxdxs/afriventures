import { notFound } from "next/navigation";

/** Any address without a page of its own shows the site's "not found" page. */
export default function Missing() {
  notFound();
}
