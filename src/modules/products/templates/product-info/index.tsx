import { HttpTypes } from "@medusajs/types"
import { Heading } from "@medusajs/ui"
import { stripHtmlTags } from "@lib/util/sanitize-html"
import { Tag } from "lucide-react"

type ProductInfoProps = {
  product: HttpTypes.StoreProduct
  className?: string
}

export const getProductSubtitle = (product: HttpTypes.StoreProduct) => {
  const metadata = (product.metadata as Record<string, any>) || {}

  if (product.subtitle) return product.subtitle
  if (metadata.sub_title) return metadata.sub_title
  if (!product.description) return undefined

  const plain = stripHtmlTags(
    product.description.split("\n\n")[0]?.replace(/^#+\s*/, "") || ""
  )
  return plain.length > 160 ? `${plain.slice(0, 157)}...` : plain || undefined
}

const ProductInfo = ({ product, className = "" }: ProductInfoProps) => {
  const subtitle =
    getProductSubtitle(product) || "১০০% খাঁটি ও প্রাকৃতিক কাঁচা মধু।"

  return (
    <div id="product-info" className={`space-y-3 ${className}`}>
      {/* Main Title */}
      <Heading
        level="h1"
        className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight leading-tight"
        data-testid="product-title"
      >
        {product.title}
      </Heading>

      {/* Subtitle from Dashboard */}
      <p
        className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed font-medium"
        data-testid="product-description"
      >
        {subtitle}
      </p>

      {/* Tags Badges from Dashboard */}
      {product.tags && product.tags.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {product.tags.map((tag) => (
            <span
              key={tag.id}
              className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 hover:border-amber-400 transition-colors"
            >
              <Tag className="w-2.5 h-2.5 text-amber-500" />
              <span>{tag.value}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

export default ProductInfo
