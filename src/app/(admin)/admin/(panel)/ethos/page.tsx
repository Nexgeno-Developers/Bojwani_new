import { prisma } from "@/lib/db";
import ListEditor from "@/components/admin/ListEditor";

export default async function EthosPage() {
  const items = await prisma.ethosPoint.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
  return (
    <div className="stack">
      <header className="page-head">
        <h1>Ethos Points</h1>
        <p className="muted">The points of the Ethos page. They appear one after another, each with a gold dot.</p>
      </header>
      <ListEditor
        model="ethosPoint"
        itemLabel="Point"
        titleKey="title"
        initial={items}
        blank={{ title: "", text: "", hideOnDesktop: false, active: true }}
        columns={[
          { key: "title", label: "Title", type: "text", wide: true },
          { key: "text", label: "Text", type: "textarea" },
          { key: "hideOnDesktop", label: "Hide on wide (desktop) screens", type: "checkbox", help: "The desktop page fits four points. Phones always show every point." },
          { key: "active", label: "Visible", type: "checkbox" },
        ]}
      />
    </div>
  );
}
