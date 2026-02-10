import ResourceManager from "../../components/ResourceManager";
import { caResources } from "../../lib/resource-data";

export default function CaResourcesPage() {
  return (
    <ResourceManager
      typeKey="ca"
      typeLabel="Current Affairs"
      title="Current Affairs Manager"
      description="Plan and release daily, weekly, and monthly CA updates."
      metricLabel="Reads"
      metaLabel="Cadence"
      metaPlaceholder="e.g., Weekly"
      primaryActionLabel="Upload CA Pack"
      items={caResources}
    />
  );
}
