type ComparisonFieldProps = {
  label: string;
  defaultField: string;
  fields: ReadonlyArray<{ key: string; header: string }>;
};

/** Native selection keeps article tables usable before hydration. */
export function ComparisonField({ label, defaultField, fields }: ComparisonFieldProps) {
  return (
    <label className="comparison-field font-sans text-sm">
      {label}
      <select defaultValue={defaultField} data-brand-control-id="control:selection">
        {fields.map(({ key, header }) => <option key={key} value={key}>{header}</option>)}
      </select>
    </label>
  );
}
