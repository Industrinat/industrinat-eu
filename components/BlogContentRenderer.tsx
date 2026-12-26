// components/BlogContentRenderer.tsx
// Delad renderer för blogginlägg
// Samma logik som Flowen använder för preview → live-sajten visar identiskt

import React from 'react'
import Link from 'next/link'

export interface BlogVideo {
  url: string
  title?: string
}

interface Props {
  content: string
  videos?: BlogVideo[]
  className?: string
}

type VideoEmbed =
  | { provider: 'youtube'; id: string }
  | { provider: 'vimeo'; id: string }
  | null

export function parseVideoUrl(input: string): VideoEmbed {
  if (!input) return null
  const trimmed = input.trim()

  const ytShort = trimmed.match(/youtu\.be\/([A-Za-z0-9_-]{6,})/)
  if (ytShort) return { provider: 'youtube', id: ytShort[1] }

  const ytWatch = trimmed.match(/youtube\.com\/watch\?[^"'\s]*v=([A-Za-z0-9_-]{6,})/)
  if (ytWatch) return { provider: 'youtube', id: ytWatch[1] }

  const ytEmbed = trimmed.match(/youtube\.com\/embed\/([A-Za-z0-9_-]{6,})/)
  if (ytEmbed) return { provider: 'youtube', id: ytEmbed[1] }

  const vimeoPlayer = trimmed.match(/player\.vimeo\.com\/video\/(\d{4,})/)
  if (vimeoPlayer) return { provider: 'vimeo', id: vimeoPlayer[1] }

  const vimeoDirect = trimmed.match(/vimeo\.com\/(\d{4,})/)
  if (vimeoDirect) return { provider: 'vimeo', id: vimeoDirect[1] }

  return null
}

function VideoFrame({ embed, title }: { embed: VideoEmbed; title?: string }) {
  if (!embed) return null

  const src =
    embed.provider === 'youtube'
      ? `https://www.youtube.com/embed/${embed.id}`
      : `https://player.vimeo.com/video/${embed.id}`

  const allow =
    embed.provider === 'youtube'
      ? 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture'
      : 'autoplay; fullscreen; picture-in-picture'

  return (
    <div
      className="relative w-full overflow-hidden rounded-lg bg-black mb-6"
      style={{ paddingBottom: '56.25%' }}
    >
      <iframe
        src={src}
        title={title || 'Video'}
        className="absolute inset-0 w-full h-full"
        allow={allow}
        allowFullScreen
        loading="lazy"
      />
    </div>
  )
}

// Första "fallskyddsnät" i brödtexten blir en länk till /fallskyddsnat.
// Böjningar räknas (nätet, näten, genitiv), och ett mått direkt före ordet
// följer med i länken ("5/45-fallskyddsnät"). Andra sammansatta ord, som
// "fallskyddsnätsmontage", räknas inte. Snedstrecket utesluter webbadresser.
// a\u0308 är ett ä skrivet som två tecken.
const FALLSKYDDSNAT_WORD =
  /(?<![\p{L}\p{M}\p{N}_/-])(?:\d+(?:[.,]\d+)?\/\d+(?:[.,]\d+)?-)?fallskyddsn(?:ä|a\u0308)t(?:et|en)?s?(?![\p{L}\p{M}\p{N}_-])/iu

// Artikeln har redan en adress till /fallskyddsnat (inte till en undersida
// eller till /fallskyddsnat-pa-for-golf)
const FALLSKYDDSNAT_URL = /\/fallskyddsnat\/?(?![\w/-])/i

// Rader som visas som stycken men är rubriker, citat eller innehåller en
// länk eller bild i markdown/HTML
const NOT_BODY_TEXT = /^\s*(?:#|>|["”“»«]|[–—]\s)|\]\(|<(?:a|img|h[1-6]|figcaption|blockquote|button)\b/i

function findLinkLine(lines: string[]): number {
  if (lines.some(line => FALLSKYDDSNAT_URL.test(line))) return -1
  return lines.findIndex(
    line => !NOT_BODY_TEXT.test(line) && FALLSKYDDSNAT_WORD.test(line)
  )
}

function linkFallskyddsnat(text: string): React.ReactNode {
  const match = FALLSKYDDSNAT_WORD.exec(text)
  if (!match) return text
  return (
    <>
      {text.slice(0, match.index)}
      <Link href="/fallskyddsnat" className="text-orange-500 hover:text-orange-600 underline">
        {match[0]}
      </Link>
      {text.slice(match.index + match[0].length)}
    </>
  )
}

export default function BlogContentRenderer({
  content,
  videos = [],
  className = '',
}: Props) {
  const lines = content.split('\n')
  const linkLine = findLinkLine(lines)

  const validVideos = videos
    .map(v => ({ embed: parseVideoUrl(v.url), title: v.title }))
    .filter(v => v.embed !== null)

  return (
    <div className={`prose prose-lg max-w-none ${className}`}>
      {validVideos.length > 0 && (
        <div className="not-prose mb-8">
          {validVideos.map((v, i) => (
            <VideoFrame key={i} embed={v.embed} title={v.title} />
          ))}
        </div>
      )}

      {lines.map((line, index) => {
        if (line.startsWith('## ')) {
          return (
            <h2
              key={index}
              className="text-2xl font-bold text-gray-900 mt-8 mb-4"
            >
              {line.replace('## ', '')}
            </h2>
          )
        }

        if (line.startsWith('- ')) {
          const text = line.replace('- ', '')
          return (
            <li key={index} className="text-gray-600 ml-4">
              {index === linkLine ? linkFallskyddsnat(text) : text}
            </li>
          )
        }

        if (line.trim()) {
          return (
            <p key={index} className="text-gray-600 mb-4">
              {index === linkLine ? linkFallskyddsnat(line) : line}
            </p>
          )
        }

        return null
      })}
    </div>
  )
}
