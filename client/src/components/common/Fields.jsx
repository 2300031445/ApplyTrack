import { useId } from 'react';

export function Field({ label, error, children, className = '', ...props }) {
  const id = useId();
  const control = { id, 'aria-invalid': !!error, 'aria-describedby': error ? `${id}-error` : undefined, ...props };
  return <div className={`field ${className}`}>
    <label htmlFor={id}>{label}{props.required && <span className="required"> *</span>}</label>
    {children ? children(control) : <input {...control} />}
    {error && <small id={`${id}-error`} className="field-error">{error}</small>}
  </div>;
}

export function SelectField({ options, placeholder = 'Select an option', ...props }) {
  return <Field {...props}>{control => <select {...control}>
    <option value="">{placeholder}</option>
    {options.map(option => {
      const value = typeof option === 'string' ? option : option.value;
      const label = typeof option === 'string' ? option : option.label;
      return <option key={value} value={value}>{label}</option>;
    })}
  </select>}</Field>;
}
