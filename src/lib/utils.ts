import { useEffect, useMemo } from 'react'

/** Join class names, skip false values. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ')
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10)
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB'
  if (bytes < 1024) return `${bytes} B`
  const units = ['KB', 'MB', 'GB']
  let value = bytes / 1024
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit += 1
  }
  return `${value >= 100 ? value.toFixed(0) : value.toFixed(1)} ${units[unit]}`
}

/** Positive number = saving, negative = growth. */
export function savingsPercent(before: number, after: number): number {
  if (!before) return 0
  return Math.round(((before - after) / before) * 100)
}

/**
 * File names that browsers and Windows accept. Some characters make the
 * download fail or drop the extension, so they are replaced.
 */
export function safeFilename(filename: string): string {
  const cleaned = filename
    .replace(/[\\/:*?"<>|]+/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
  return cleaned || 'download'
}

/**
 * Save a blob as a file. Keeps the object URL alive long enough for the
 * browser save dialog, which is the slow part on large files.
 */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = safeFilename(filename)
  link.rel = 'noopener'
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 120_000)
}

export function baseName(filename: string): string {
  return filename.replace(/\.[^.]+$/, '') || 'file'
}

export function extensionOf(filename: string): string {
  const match = /\.([^.]+)$/.exec(filename)
  return match ? match[1].toLowerCase() : ''
}

export function replaceExtension(filename: string, ext: string): string {
  return `${baseName(filename)}.${ext}`
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/** Object URL for a blob that is revoked when it changes or unmounts. */
export function useObjectUrl(blob: Blob | null | undefined): string | null {
  const url = useMemo(() => (blob ? URL.createObjectURL(blob) : null), [blob])
  useEffect(() => {
    if (!url) return
    return () => URL.revokeObjectURL(url)
  }, [url])
  return url
}

/**
 * Parse a page range string such as "1-3, 5" (groups split by ";").
 * Returns page groups (1-based) or an error message.
 */
export function parsePageGroups(
  input: string,
  total: number,
): { groups: number[][] } | { error: string } {
  const trimmed = input.trim()
  if (!trimmed) return { error: 'Enter at least one page or range.' }

  const groups: number[][] = []
  for (const rawGroup of trimmed.split(';')) {
    const groupText = rawGroup.trim()
    if (!groupText) continue
    const pages: number[] = []
    for (const rawToken of groupText.split(',')) {
      const token = rawToken.trim()
      if (!token) continue
      const match = /^(\d+)\s*(?:-\s*(\d+))?$/.exec(token)
      if (!match) return { error: `"${token}" is not a valid page or range.` }
      const start = Number(match[1])
      const end = match[2] ? Number(match[2]) : start
      if (start < 1 || end < 1 || start > total || end > total) {
        return { error: `Page numbers must be between 1 and ${total}.` }
      }
      if (start > end) return { error: `Range "${token}" must start before it ends.` }
      for (let page = start; page <= end; page += 1) {
        if (!pages.includes(page)) pages.push(page)
      }
    }
    if (pages.length) groups.push(pages)
  }

  if (!groups.length) return { error: 'Enter at least one page or range.' }
  return { groups }
}
