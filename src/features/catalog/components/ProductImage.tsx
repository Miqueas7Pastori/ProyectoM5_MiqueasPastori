import { useState } from 'react'

type ProductImageProps = {
  name: string
  imageUrl: string
  fit?: 'cover' | 'contain'
}

export function ProductImage({ name, imageUrl, fit = 'cover' }: ProductImageProps) {
  const [failed, setFailed] = useState(false)

  if (!imageUrl || failed) {
    return (
      <div className="flex aspect-[16/10] items-center justify-center bg-surface-2 text-sm text-muted">
        Sin foto
      </div>
    )
  }

  if (fit === 'contain') {
    return (
      <div className="flex max-h-[58dvh] min-h-56 items-center justify-center bg-white">
        <img
          alt={name}
          className="max-h-[58dvh] w-full object-contain"
          onError={() => setFailed(true)}
          src={imageUrl}
        />
      </div>
    )
  }

  return (
    <img
      alt={name}
      className="aspect-[16/10] w-full object-cover transition duration-300 group-hover:scale-[1.03]"
      onError={() => setFailed(true)}
      src={imageUrl}
    />
  )
}
