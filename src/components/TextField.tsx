export const controlClass =
  'h-11 w-full min-w-0 rounded-lg border border-line bg-surface px-3 text-base text-ink outline-none ring-accent focus:ring-2'

type TextFieldProps = {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
  type?: 'text' | 'email' | 'password' | 'search'
  autoComplete?: string
  inputMode?: 'decimal' | 'numeric' | 'text' | 'email' | 'search' | 'tel'
  placeholder?: string
  disabled?: boolean
}

export function TextField({
  id,
  label,
  value,
  onChange,
  error,
  type = 'text',
  autoComplete,
  inputMode,
  placeholder,
  disabled,
}: TextFieldProps) {
  const errorId = `${id}-error`

  return (
    <div className="flex flex-col gap-1">
      <label className="flex flex-col gap-1 text-sm font-medium text-muted" htmlFor={id}>
        {label}
        <input
          aria-describedby={error ? errorId : undefined}
          aria-invalid={error ? true : undefined}
          autoComplete={autoComplete}
          className={controlClass}
          disabled={disabled}
          id={id}
          inputMode={inputMode}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          type={type}
          value={value}
        />
      </label>
      {error ? (
        <span className="text-sm font-normal text-danger" id={errorId}>
          {error}
        </span>
      ) : null}
    </div>
  )
}
