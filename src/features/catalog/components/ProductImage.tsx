import { useState } from 'react'

type ProductImageProps = {
  name: string
  imageUrl: string
}

export function ProductImage({ name, imageUrl }: ProductImageProps) {
  const [failed, setFailed] = useState(false)

  if (!imageUrl || failed) {
    return (
      <div className="flex aspect-square items-center justify-center bg-stone-200 text-sm text-stone-500">
        Sin foto
      </div>
    )
  }

  return (
    <img
      alt={name}
      className="aspect-square w-full object-cover"
      onError={() => setFailed(true)}
      src={imageUrl}
    />
  )
}
