import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react';

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
};
export function TextField({ label, hint, id, ...props }: FieldProps) {
  const fieldId = id || props.name;
  return (
    <div className="field">
      <label htmlFor={fieldId}>{label}</label>
      <input id={fieldId} {...props} />
      {hint && <small>{hint}</small>}
    </div>
  );
}
type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  hint?: string;
};
export function TextAreaField({ label, hint, id, ...props }: TextAreaProps) {
  const fieldId = id || props.name;
  return (
    <div className="field">
      <label htmlFor={fieldId}>{label}</label>
      <textarea id={fieldId} {...props} />
      {hint && <small>{hint}</small>}
    </div>
  );
}
