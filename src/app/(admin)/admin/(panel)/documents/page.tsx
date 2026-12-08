import { prisma } from "@/lib/db";
import ListEditor from "@/components/admin/ListEditor";

export default async function DocumentsPage() {
  const items = await prisma.document.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
  return (
    <div className="stack">
      <header className="page-head">
        <h1>Documents</h1>
        <p className="muted">
          Permissions and clearances shown on the documents page (opened from the gold dot on the project sketch).
          Each document is a PDF plus one picture per page; the first page picture is its thumbnail.
        </p>
      </header>
      <ListEditor
        model="document"
        itemLabel="Document"
        titleKey="title"
        initial={items}
        blank={{ title: "", subtitle: "", pdf: "", pages: "", active: true }}
        columns={[
          { key: "title", label: "Title", type: "text" },
          { key: "subtitle", label: "Issued by / date (your reference)", type: "text" },
          { key: "pdf", label: "Original PDF", type: "file", accept: "application/pdf", help: "Opened by the “Open original PDF” link under the pages." },
          { key: "pages", label: "Page pictures", type: "images", help: "One JPG or PNG per page, in reading order. A document without page pictures is not shown." },
          { key: "active", label: "Visible", type: "checkbox" },
        ]}
      />
    </div>
  );
}
