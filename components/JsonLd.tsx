import { serializeJsonLd } from '@/lib/json-ld'

interface JsonLdProps {
  data: unknown
}

export function JsonLd({ data }: JsonLdProps) {
  if (data == null) return null

  return (
    <script
      dangerouslySetInnerHTML={{
        __html: serializeJsonLd(data),
      }}
      type='application/ld+json'
    />
  )
}
