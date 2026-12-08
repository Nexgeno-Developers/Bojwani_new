import Link from "next/link";
import { prisma } from "@/lib/db";
import { SETTING_GROUPS } from "@/lib/cms-schema";

export default async function Dashboard() {
  const [ethos, homes, upcoming, documents, media] = await Promise.all([
    prisma.ethosPoint.count(),
    prisma.completedHome.count(),
    prisma.upcomingLocation.count(),
    prisma.document.count(),
    prisma.media.count(),
  ]);
  const lists = [
    { href: "/admin/ethos", title: "Ethos Points", n: ethos, d: "Points of the Ethos page" },
    { href: "/admin/completed-homes", title: "Completed Homes", n: homes, d: "Picture cards with name and location" },
    { href: "/admin/upcoming-locations", title: "Upcoming Locations", n: upcoming, d: "Locations and their descriptions" },
    { href: "/admin/documents", title: "Documents", n: documents, d: "Permissions: PDFs and page pictures" },
    { href: "/admin/media", title: "Media Library", n: media, d: "All uploaded pictures, PDFs and music" },
  ];
  return (
    <div className="stack">
      <header className="page-head">
        <h1>Dashboard</h1>
        <p className="muted">Everything on the website can be edited from here. Changes go live as soon as you save.</p>
      </header>
      <h2 className="sec-h">Page sections</h2>
      <div className="tiles">
        {SETTING_GROUPS.map((g) => (
          <Link key={g.slug} href={`/admin/settings/${g.slug}`} className="tile">
            <strong>{g.title}</strong>
            <span className="muted">{g.description}</span>
          </Link>
        ))}
      </div>
      <h2 className="sec-h">Lists</h2>
      <div className="tiles">
        {lists.map((l) => (
          <Link key={l.href} href={l.href} className="tile">
            <strong>{l.title} <span className="badge">{l.n}</span></strong>
            <span className="muted">{l.d}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
