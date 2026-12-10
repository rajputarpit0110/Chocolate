/** Floating-label form field. `as` can be input | textarea | select. */
export default function Field({ id, label, as = 'input', error, fixed, children, ...rest }) {
  const Tag = as;
  return (
    <div className={`field ${error ? 'err' : ''}`}>
      <Tag id={id} name={id} placeholder=" " {...rest}>{children}</Tag>
      <label htmlFor={id} className={fixed ? 'fixed' : ''}>{label}</label>
    </div>
  );
}
