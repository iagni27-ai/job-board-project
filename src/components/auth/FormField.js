
export default function FormField({
  id,
  label,
  error,
  hint,
  suffix,
  ...inputProps
}) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  const describedBy = [
    hint && !error ? hintId : null,
    error ? errorId : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div>
      <label
        htmlFor={id}
        className="block text-sm font-semibold text-[#383128]"
      >
        {label}
      </label>

      <div className="relative mt-2">
        <input
          id={id}
          name={id}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={describedBy || undefined}
          className={`h-12 w-full border bg-white px-3 text-sm text-[#25211c] placeholder:text-[#aaa094] transition-colors focus:outline-none focus:ring-2 focus:ring-inset ${
            suffix ? "pr-24" : ""
          } ${
            error
              ? "border-red-400 focus:border-red-400 focus:ring-red-100"
              : "border-[#dcd5ca] focus:border-[#a65f40] focus:ring-[#f1e3d9]"
          }`}
          {...inputProps}
        />

        {suffix && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-2">
            {suffix}
          </div>
        )}
      </div>

      {hint && !error && (
        <p
          id={hintId}
          className="mt-2 text-xs leading-5 text-[#8a8175]"
        >
          {hint}
        </p>
      )}

      {error && (
        <p
          id={errorId}
          role="alert"
          className="mt-2 text-xs leading-5 text-red-600"
        >
          {error}
        </p>
      )}
    </div>
  );
}
