const dateFormatter = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

export default function formatAdminDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date);
}
