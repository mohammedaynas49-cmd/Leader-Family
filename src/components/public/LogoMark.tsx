export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      role="img"
      aria-label="Dar Al Karama"
      className={className}
    >
      <rect width="32" height="32" rx="7" fill="#24382E" />
      <path
        fill="#F4EFE6"
        d="M6.5 27.2V15.4C6.5 10 10.6 6.2 16 6.2s9.5 3.8 9.5 9.2v11.8h-2.6V15.4c0-4-3-7-6.9-7s-6.9 3-6.9 7v11.8H6.5z"
      />
      <path
        fill="#A6844A"
        d="M16 10.2 18.4 14h-4.8L16 10.2zm0 3.4 2.9 4.5h-5.8L16 13.6zm0 3.8 3.5 5.4H12.5L16 17.4z"
      />
      <rect x="14.9" y="22.2" width="2.2" height="4.6" rx="0.4" fill="#8C3A2F" />
    </svg>
  );
}
