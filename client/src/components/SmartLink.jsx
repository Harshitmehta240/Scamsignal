export default function SmartLink({
  to,
  href,
  children,
  className,
  onClick,
  ...props
}) {
  return (
    <a
      href={to || href || "#"}
      className={className}
      onClick={onClick}
      {...props}
    >
      {children}
    </a>
  );
}