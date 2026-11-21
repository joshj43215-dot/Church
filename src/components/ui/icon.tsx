import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Check,
  Circle,
  Clock3,
  HeartHandshake,
  MapPin,
  Play,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import type { IconName } from "@/content/types";

const icons: Record<IconName, LucideIcon> = {
  calendar: CalendarDays,
  users: UsersRound,
  heart: HeartHandshake,
  book: BookOpen,
  map: MapPin,
  clock: Clock3,
  check: Check,
  arrow: ArrowUpRight,
  play: Play,
};

export function Icon({
  name,
  className,
  strokeWidth = 1.6,
}: {
  name: IconName;
  className?: string;
  strokeWidth?: number;
}) {
  const Component = icons[name] ?? Circle;

  return <Component className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}
