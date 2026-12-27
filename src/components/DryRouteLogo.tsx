interface DryRouteLogoProps {
  className?: string;
}

export function DryRouteLogo({ className = 'h-6 w-6' }: DryRouteLogoProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="34"
        height="34"
        rx="6"
        fill="#18181B"
        stroke="#27272A"
        strokeWidth="1.2"
      />
      <path
        d="M18 6.8C18 6.8 9.8 16.3 9.8 21.8C9.8 26.3 13.5 29.8 18 29.8C22.5 29.8 26.2 26.3 26.2 21.8C26.2 16.3 18 6.8 18 6.8Z"
        stroke="#F4F4F5"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M12.6 24.4C14.8 24.4 15.2 21.1 18 21.1C20.8 21.1 21.2 17.6 23.2 16.1"
        stroke="#22D3EE"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <circle cx="12.6" cy="24.4" r="1.5" fill="#22D3EE" />
      <circle cx="23.2" cy="16.1" r="1.5" fill="#F4F4F5" />
    </svg>
  );
}
