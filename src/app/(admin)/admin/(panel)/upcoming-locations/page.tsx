import { prisma } from "@/lib/db";
import ListEditor from "@/components/admin/ListEditor";

export default async function UpcomingLocationsPage() {
  const items = await prisma.upcomingLocation.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
  return (
    <div className="stack">
      <header className="page-head">
        <h1>Upcoming Locations</h1>
        <p className="muted">The locations of the Upcoming Locations page. The desktop page is laid out for three.</p>
      </header>
      <ListEditor
        model="upcomingLocation"
        itemLabel="Location"
        titleKey="name"
        initial={items}
        blank={{ name: "", text: "", opensProject: false, active: true }}
        columns={[
          { key: "name", label: "Name", type: "text", wide: true },
          { key: "text", label: "Text", type: "textarea" },
          { key: "opensProject", label: "Tapping it opens the project popup", type: "checkbox", help: "The popup (sketch picture and documents) is edited under Project popup." },
          { key: "active", label: "Visible", type: "checkbox" },
        ]}
      />
    </div>
  );
}
