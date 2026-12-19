interface RememberMerchantCheckboxProps {
  merchantName: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function RememberMerchantCheckbox({
  merchantName,
  checked,
  onChange,
}: RememberMerchantCheckboxProps) {
  return (
    <label className="flex min-h-touch items-center gap-2 text-xs text-muted">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 accent-primary"
      />
      {`Usar sempre para “${merchantName}”`}
    </label>
  );
}
