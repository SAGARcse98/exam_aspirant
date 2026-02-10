import CollectionManager from "../components/CollectionManager";

export default function ExamsPage() {
  return (
    <CollectionManager
      collection="exams"
      title="Exam Tracker"
      description="Plan and manage Banking and SSC exam cycles."
      fields={[
        { key: "title", label: "Exam Name", type: "text" },
        {
          key: "track",
          label: "Track",
          type: "select",
          options: ["Banking", "SSC"],
        },
        { key: "date", label: "Exam Date", type: "date" },
        {
          key: "status",
          label: "Status",
          type: "select",
          options: ["Upcoming", "Active", "Closed"],
        },
      ]}
    />
  );
}
