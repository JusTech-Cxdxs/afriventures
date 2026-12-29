import Link from "next/link";
import { getContent } from "@/content";

export default async function NotFound() {
  const { notFound } = await getContent("en");
  return (
    <div className="wrap section">
      <h1>{notFound.title}</h1>
      <p className="lead">{notFound.text}</p>
      <p style={{ marginTop: "2rem" }}>
        <Link href={notFound.link.href} className="button">
          {notFound.link.label}
        </Link>
      </p>
    </div>
  );
}
