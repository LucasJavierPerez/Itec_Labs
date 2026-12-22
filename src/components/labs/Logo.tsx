import emptyLogo from "@/assets/brand/itec-labs-empty.webp";

/**
 * The official logo with its three balls lifted out of the artwork, so they can
 * circle inside the flask. Positions are percentages of the original 504px file.
 */
export function LogoMark({ className = "h-11 w-11" }: { className?: string }) {
  return (
    <span aria-hidden className={`logo-mark relative block shrink-0 ${className}`}>
      <img
        src={emptyLogo}
        alt=""
        width={504}
        height={504}
        className="h-full w-full rounded-full ring-2 ring-[#bac3cd]"
      />
      <span className="logo-orbit absolute inset-0">
        <span className="logo-ball left-[13.5%] top-[22.2%] bg-[#4f9554]" />
        <span className="logo-ball left-[28.5%] top-[24.4%] bg-[#f7df52]" />
        <span className="logo-ball left-[23.4%] top-[37.6%] bg-[#4179b8]" />
      </span>
    </span>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <LogoMark />
      <span className="font-display text-xl font-medium leading-none whitespace-nowrap">
        iTec Labs
      </span>
    </span>
  );
}
