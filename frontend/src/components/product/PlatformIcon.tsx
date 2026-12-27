import { Computer, Gamepad2, Joystick, Monitor, Rocket, Shield, Trophy, type LucideIcon } from 'lucide-react'

/** Neutral icons on purpose: platform logos are trademarks. A platform we do not know gets the default. */
const icons: Record<string, LucideIcon> = {
  steam: Monitor,
  playstation: Gamepad2,
  xbox: Joystick,
  nintendo: Rocket,
  'epic-games': Shield,
  'ea-app': Trophy,
}

export function PlatformIcon({ slug, className }: { slug: string; className?: string }) {
  const Icon = icons[slug] ?? Computer
  return <Icon aria-hidden className={className} />
}
