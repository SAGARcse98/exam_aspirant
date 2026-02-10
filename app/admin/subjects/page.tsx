import CollectionManager from "../components/CollectionManager";

export default function SubjectsPage() {
  return (
    <CollectionManager
      collection="subjects"
      title="Subject Library"
      description="Organize subject topics for Banking and SSC preparation."
      fields={[
        { key: "title", label: "Subject", type: "text" },
        {
          key: "track",
          label: "Track",
          type: "select",
          options: ["Banking", "SSC", "Both"],
        },
        {
          key: "category",
          label: "Category",
          type: "select",
          options: [
            "Arithmetic",
            "Reasoning",
            "General Awareness",
            "Banking",
            "English",
            "Current Affairs",
            "Quant",
            "Other",
          ],
        },
        {
          key: "status",
          label: "Status",
          type: "select",
          options: ["Active", "Draft"],
        },
      ]}
    />
  );
}
