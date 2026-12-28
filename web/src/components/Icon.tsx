import { ICONS, type IconName } from "@/icons/names";

export function Icon({ name, className = "", slot }: { name: IconName; className?: string; slot?: string }) {
  const [fill, char] = ICONS[name];
  return <i aria-hidden="true" data-icon={slot} className={`ic ${fill ? "ic-fill" : "ic-bold"} ${className}`}>{char}</i>;
}
