
import "./Input.css";

function Input({
  label,
  error,
  id,
  type = "text",
  placeholder,
  value,
  onChange,
  name,
  required = false,
  disabled = false,
}) {
  return (
    <div className="input-group">
      {label && (
        <label htmlFor={id} className="input-label">
          {label}
          {required && <span className="required-mark"> *</span>}
        </label>
      )}

      <input
        id={id}
        name={name}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        disabled={disabled}
        className={`form-input ${error ? "input-error" : ""}`}
      />

      {error && <span className="input-error-message">{error}</span>}
    </div>
  );
}

export default Input;
