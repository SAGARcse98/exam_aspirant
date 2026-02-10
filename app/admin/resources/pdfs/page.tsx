import ResourceManager from "../../components/ResourceManager";
import { pdfResources } from "../../lib/resource-data";

export default function PdfResourcesPage() {
  return (
    <ResourceManager
      typeKey="pdfs"
      typeLabel="PDFs"
      title="PDF Vault Manager"
      description="Handle formula sheets, practice packs, and downloadable notes."
      metricLabel="Downloads"
      metaLabel="Pages"
      metaPlaceholder="e.g., 36 pages"
      primaryActionLabel="Upload PDF"
      items={pdfResources}
    />
  );
}
