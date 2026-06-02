import { childInitials } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface ChildAvatarProps {
  name: string
  color?: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function ChildAvatar({ name, color = '#3D6B4F', size = 'md', className }: ChildAvatarProps) {
  const sizeClasses = {
    sm: 'w-6 h-6 text-xs',
    md: 'w-8 h-8 text-sm',
    lg: 'w-10 h-10 text-base',
  }

  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-full font-semibold text-white flex-shrink-0',
        sizeClasses[size],
        className
      )}
      style={{ backgroundColor: color }}
    >
      {childInitials(name)}
    </span>
  )
}
