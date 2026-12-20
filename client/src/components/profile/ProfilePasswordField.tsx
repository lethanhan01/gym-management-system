import { FormField, Input } from '@/components/ui/forms'

export function ProfilePasswordField({
  label,
  value,
  onChange,
}: Readonly<{
  label: string
  value: string
  onChange: (value: string) => void
}>) {
  return (
    <FormField label={label} required>
      <Input
        aria-label={label}
        type="password"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required
      />
    </FormField>
  )
}

