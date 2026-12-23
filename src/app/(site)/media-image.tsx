import type { Media } from '@/payload-types'
import Image from 'next/image'

export function MediaImage({ media, alt, className, sizes }: {
  media: Media
  alt?: string
  className?: string
  sizes: string
}) {
  if (!media.url) return null

  return (
    <Image
      src={media.url}
      alt={alt || media.alt}
      width={media.width || 760}
      height={media.height || 760}
      className={className}
      sizes={sizes}
    />
  )
}
