export function Logo({ compact = false, className = "" }: { compact?: boolean; className?: string }) {
  return (
    <span className={`inline-flex flex-col leading-none ${className}`}>
      <span className="font-logo text-[1.4rem] font-semibold leading-none tracking-[0.06em] text-navy">
        GAME<sup className="ml-0.5 align-super font-sans text-[0.6rem] font-normal tracking-normal">®</sup>
      </span>
      {!compact && (
        <span className="mt-1 text-[0.55rem] font-medium leading-none tracking-[0.01em] text-brand-red">
          Global Academy of Management and Entrepreneurship
        </span>
      )}
    </span>
  );
}
