import { forwardRef, type ElementType } from 'react'
import { cn } from '@/lib/utils'
import {
  headingVariants,
  defaultLevelSizeMap,
  type HeadingProps,
  type HeadingLevel,
  type HeadingSize,
  type HeadingVariantsProps,
} from './heading-utils'

export type { HeadingProps, HeadingLevel, HeadingSize, HeadingVariantsProps }

export const Heading = forwardRef<HTMLHeadingElement, HeadingProps>(
  ({ level, size, tone, truncate, className, children, ...props }, ref) => {
    const Component = `h${level}` as ElementType
    const effectiveSize = size ?? defaultLevelSizeMap[level]

    return (
      <Component
        ref={ref}
        className={cn(
          headingVariants({ size: effectiveSize, tone, truncate }),
          className
        )}
        {...props}
      >
        {children}
      </Component>
    )
  }
)
Heading.displayName = 'Heading'
