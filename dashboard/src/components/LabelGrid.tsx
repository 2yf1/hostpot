import { TextField } from "./ui";

export function LabelGrid({
  prefix,
  fields,
}: {
  prefix: string;
  fields: Array<{ key: string; label: string }>;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {fields.map((field) => (
        <TextField
          key={field.key}
          path={`${prefix}.${field.key}`}
          label={field.label}
        />
      ))}
    </div>
  );
}
