interface RoleBadgeProps {
  role: "ASSISTANT" | "ADMIN";
}

export default function RoleBadge({ role }: RoleBadgeProps) {
  const styles =
    role === "ADMIN"
      ? "bg-purple-100 text-purple-700 border-purple-200"
      : "bg-blue-100 text-blue-700 border-blue-200";

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles}`}
    >
      {role}
    </span>
  );
}
