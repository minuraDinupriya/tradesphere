/** Builds consistent accessibility attributes linking an input to its error or hint text. */
export function fieldProps(id: string, error?: string, hasHint = false) {
  return {
    id,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? `${id}-error` : hasHint ? `${id}-hint` : undefined,
  }
}
