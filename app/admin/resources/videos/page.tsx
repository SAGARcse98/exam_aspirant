import ResourceManager from "../../components/ResourceManager";
import { videoResources } from "../../lib/resource-data";

export default function VideoResourcesPage() {
  return (
    <ResourceManager
      typeKey="videos"
      typeLabel="Videos"
      title="Video Library Manager"
      description="Upload, schedule, and polish video lessons for Banking and SSC."
      metricLabel="Views"
      metaLabel="Duration"
      metaPlaceholder="e.g., 18 min"
      primaryActionLabel="Upload Video"
      items={videoResources}
    />
  );
}
