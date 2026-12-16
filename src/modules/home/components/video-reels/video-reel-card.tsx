"use client"

import React from "react"
import {
  Play,
  Volume2,
  VolumeX,
  ShoppingCart,
  X,
  MapPin,
  Clock,
  Radio,
} from "lucide-react"
import { formatPrice } from "@lib/util/money"
import { optimizeCloudinaryUrl } from "@lib/util/media-helpers"
import { parseVideoSource, ReelItem, SAFE_POSTERS } from "./reel-helpers"

type VideoReelCardProps = {
  reel: ReelItem
  index: number
  isPlaying: boolean
  isSelected: boolean
  isMuted: boolean
  isPaused: boolean
  playCount: number
  isAdding: boolean
  setVideoRef: (el: HTMLVideoElement | null) => void
  onStartPlay: (e: React.MouseEvent) => void
  onStopPlay: (e: React.MouseEvent) => void
  onToggleMute: (e: React.MouseEvent) => void
  onVideoEnded: () => void
  onQuickAdd: (prod: ReelItem["product"], e: React.MouseEvent) => void
}

export default function VideoReelCard({
  reel,
  index,
  isPlaying,
  isSelected,
  isMuted,
  isPaused,
  playCount,
  isAdding,
  setVideoRef,
  onStartPlay,
  onStopPlay,
  onToggleMute,
  onVideoEnded,
  onQuickAdd,
}: VideoReelCardProps) {
  const source = reel.videoSource || parseVideoSource(reel.videoUrl)
  const safeFallback = SAFE_POSTERS[index % SAFE_POSTERS.length]

  return (
    <div
      onClick={onStartPlay}
      className={`snap-start shrink-0 w-[205px] sm:w-[220px] md:w-[225px] lg:w-[calc(20%-13px)] aspect-[9/15] rounded-2xl overflow-hidden transition-all duration-300 relative flex flex-col justify-between p-3.5 cursor-pointer ${
        isPlaying
          ? "ring-2 ring-amber-500 shadow-xl shadow-amber-500/25 border-transparent"
          : isSelected
          ? "ring-2 ring-amber-400 shadow-xl shadow-amber-500/20 border-transparent scale-[1.01]"
          : "border border-amber-200/90 dark:border-zinc-800 shadow-md hover:shadow-xl hover:border-amber-400 dark:hover:border-amber-500/70"
      } bg-white dark:bg-zinc-900 group`}
    >
      {!isPlaying && (
        <div className="absolute inset-0 w-full h-full bg-amber-50/60 dark:bg-zinc-900">
          <img
            src={optimizeCloudinaryUrl(reel.posterUrl, 480)}
            alt={reel.title}
            loading="lazy"
            decoding="async"
            draggable={false}
            onError={(e) => {
              const target = e.target as HTMLImageElement
              target.src = safeFallback
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 select-none"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/10 dark:from-black/85 dark:via-black/30 dark:to-black/20 transition-colors" />
        </div>
      )}

      {isPlaying && (
        <div className="absolute inset-0 w-full h-full bg-black">
          {source.type === "youtube" ? (
            <iframe
              src={source.embedUrl}
              title={reel.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="w-full h-full border-0 pointer-events-auto"
            />
          ) : source.type === "facebook" || source.type === "iframe" ? (
            <iframe
              src={source.embedUrl}
              title={reel.title}
              allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
              allowFullScreen
              className="w-full h-full border-0 pointer-events-auto"
            />
          ) : (
            <>
              <video
                ref={setVideoRef}
                src={source.rawUrl}
                poster={reel.posterUrl}
                autoPlay
                playsInline
                muted={isMuted}
                onEnded={onVideoEnded}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/40 pointer-events-none" />
              {isPaused && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 pointer-events-none">
                  <div className="w-12 h-12 rounded-full bg-white/90 text-zinc-950 flex items-center justify-center shadow-lg">
                    <Play className="w-6 h-6 fill-zinc-950 ml-0.5" />
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      <div className="relative z-10 flex items-center justify-between gap-1 pointer-events-auto">
        {isPlaying ? (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-500 text-zinc-950 shadow-md">
            <Radio className="w-3 h-3 text-zinc-950" />
            <span>চলছে ({playCount || 1}/২)</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/95 dark:bg-black/75 backdrop-blur-md text-amber-950 dark:text-amber-300 border border-amber-200/90 dark:border-white/10 shadow-sm max-w-[135px] truncate">
            <MapPin className="w-2.5 h-2.5 shrink-0 text-amber-600 dark:text-amber-400" />
            <span className="truncate">{reel.location || "মৌচাক সাইট"}</span>
          </span>
        )}

        {isPlaying ? (
          <div className="flex items-center gap-1.5">
            {source.type === "direct" && (
              <button
                type="button"
                onClick={onToggleMute}
                className="p-1.5 rounded-full bg-white/95 dark:bg-black/75 hover:bg-white text-zinc-900 dark:text-white border border-amber-200/90 dark:border-white/10 shadow-sm backdrop-blur-md transition-colors"
                aria-label="সাউন্ড পরিবর্তন"
                title={isMuted ? "সাউন্ড অন করুন" : "মিউট করুন"}
              >
                {isMuted ? (
                  <VolumeX className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                )}
              </button>
            )}
            <button
              type="button"
              onClick={onStopPlay}
              className="p-1.5 rounded-full bg-white/95 dark:bg-black/75 hover:bg-white text-zinc-900 dark:text-white border border-amber-200/90 dark:border-white/10 shadow-sm backdrop-blur-md transition-colors"
              aria-label="ভিডিও বন্ধ করুন"
              title="বন্ধ করুন"
            >
              <X className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200 hover:text-red-500" />
            </button>
          </div>
        ) : (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/95 dark:bg-black/75 backdrop-blur-md text-zinc-700 dark:text-zinc-200 border border-amber-200/90 dark:border-white/10 shadow-sm">
            <Clock className="w-2.5 h-2.5 text-amber-600 dark:text-zinc-400" />
            <span>{reel.duration || "০:১৫"}</span>
          </span>
        )}
      </div>

      {!isPlaying && (
        <div className="relative z-10 self-center my-auto pointer-events-none">
          <div className="w-12 h-12 rounded-full bg-amber-500 text-zinc-950 flex items-center justify-center shadow-lg shadow-amber-500/30 group-hover:scale-110 group-hover:bg-amber-400 transition-all duration-300 group-hover:shadow-amber-400/50">
            <Play className="w-5 h-5 fill-zinc-950 ml-0.5" />
          </div>
        </div>
      )}

      <div className="relative z-10 space-y-2 pointer-events-auto">
        <h3 className="text-xs sm:text-[13px] font-extrabold text-white line-clamp-2 leading-snug drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] group-hover:text-amber-200 transition-colors">
          {reel.title}
        </h3>

        {reel.product && (
          <div className="flex items-center justify-between gap-1.5 p-2.5 rounded-xl bg-white/95 dark:bg-black/80 backdrop-blur-md border border-amber-200/90 dark:border-white/10 shadow-lg transition-colors">
            <div className="min-w-0 pr-1">
              <p className="text-[11px] font-bold text-zinc-900 dark:text-zinc-100 truncate leading-tight">
                {reel.product.title}
              </p>
              <p className="text-xs font-black text-amber-700 dark:text-amber-400">
                {formatPrice(reel.product.price)}
              </p>
            </div>

            <button
              type="button"
              onClick={(e) => onQuickAdd(reel.product, e)}
              disabled={isAdding}
              className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-black bg-amber-500 hover:bg-amber-400 text-zinc-950 transition-all shadow-sm active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              <ShoppingCart className="w-3 h-3 fill-zinc-950" />
              <span>{isAdding ? "যোগ হচ্ছে..." : "কিনুন"}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
