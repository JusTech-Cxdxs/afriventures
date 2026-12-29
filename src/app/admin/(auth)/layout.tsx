import Image from "next/image";
import { HexLoader } from "@/components/admin/HexLoader";
import { credit } from "@/server/credit";
import { hasDatabase } from "@/server/db";

export const dynamic = "force-dynamic";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <main className="sign">
      <div className="card">
        <HexLoader small credit="" />
        <Image src="/brand/logo.png" alt="Afri Ventures" width={186} height={44} className="onLight" />
        <Image src="/brand/logo-on-dark.png" alt="Afri Ventures" width={186} height={44} className="onDark" />
        {hasDatabase() ? children : <p>The admin needs a database. Set DATABASE_URL on the server, then run the database setup.</p>}
        {credit() ? <p className="credit">{credit()}</p> : null}
      </div>
    </main>
  );
}
