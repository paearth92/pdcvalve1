import { buttonClass, Field, fieldClass } from './ui';

export function EmailCodeForm({ action }: { action: (form: FormData) => Promise<void> }) {
  return (
    <form action={action} className="grid gap-4">
      <Field label="Work email">
        <input className={fieldClass} type="email" name="email" autoComplete="email" maxLength={254} required />
      </Field>
      <Field label="One-time code">
        <input className={fieldClass} name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,8}" minLength={6} maxLength={8} required />
      </Field>
      <button className={buttonClass} type="submit">Verify code</button>
    </form>
  );
}
