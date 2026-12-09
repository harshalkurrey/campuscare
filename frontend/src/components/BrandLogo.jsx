export default function BrandLogo({ className = 'h-11 w-auto' }) {
  return (
    <img
      src="/campus-care-logo.png"
      alt="Campus Care"
      width="942"
      height="898"
      className={`block shrink-0 object-contain ${className}`}
    />
  );
}
