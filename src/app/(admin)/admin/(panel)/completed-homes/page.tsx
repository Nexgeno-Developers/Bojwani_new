import { prisma } from "@/lib/db";
import { getMediaList } from "@/lib/media";
import ListEditor from "@/components/admin/ListEditor";

export default async function CompletedHomesPage() {
  const [items, media] = await Promise.all([
    prisma.completedHome.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
    getMediaList(),
  ]);
  return (
    <div className="stack">
      <header className="page-head">
        <h1>Completed Homes</h1>
        <p className="muted">The picture cards of the Completed Homes page: swiped on phones, shown side by side on wide screens.</p>
      </header>
      <ListEditor
        model="completedHome"
        itemLabel="Home"
        titleKey="name"
        media={media}
        initial={items}
        blank={{ name: "", location: "", image: "", active: true }}
        columns={[
          { key: "name", label: "Name", type: "text" },
          { key: "location", label: "Location", type: "text" },
          { key: "image", label: "Picture", type: "image", help: "Use a tall (portrait, about 3:4) picture." },
          { key: "active", label: "Visible", type: "checkbox" },
        ]}
      />
    </div>
  );
}
