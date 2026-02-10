import CollectionManager from "../components/CollectionManager";

export default function UsersPage() {
  return (
    <CollectionManager
      collection="users"
      title="User Management"
      description="Manage aspirants and admin users across Banking and SSC."
      fields={[
        { key: "name", label: "Name", type: "text", placeholder: "Full name" },
        {
          key: "email",
          label: "Email",
          type: "email",
          placeholder: "name@example.com",
        },
        {
          key: "role",
          label: "Role",
          type: "select",
          options: ["Student", "Admin"],
        },
        {
          key: "track",
          label: "Track",
          type: "select",
          options: ["Banking", "SSC", "Both"],
        },
        {
          key: "status",
          label: "Status",
          type: "select",
          options: ["Active", "Blocked"],
        },
      ]}
    />
  );
}
