import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'

/* 線のアイコン (16px / 線幅1.5)。色は文字色を引き継ぐ */
function Icon({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {children}
    </svg>
  )
}

export const CheckIcon = ({ className }: { className?: string }) => (
  <Icon className={className}>
    <path d="M3.5 8.5l3 3 6-7" />
  </Icon>
)

export const ArrowLeftIcon = ({ className }: { className?: string }) => (
  <Icon className={className}>
    <path d="M13 8H3M7 4L3 8l4 4" />
  </Icon>
)

export const ArrowRightIcon = ({ className }: { className?: string }) => (
  <Icon className={className}>
    <path d="M3 8h10M9 4l4 4-4 4" />
  </Icon>
)

export const PlayIcon = ({ className }: { className?: string }) => (
  <Icon className={className}>
    <path d="M5 3.5v9l7-4.5-7-4.5z" />
  </Icon>
)

/** Mac なら ⌘、それ以外は Ctrl。サーバー描画では Ctrl */
export function useModKey() {
  const [mod, setMod] = useState('Ctrl')
  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.platform)) setMod('⌘')
  }, [])
  return mod
}

/** キーキャップ */
export function Keys({ keys, className = '' }: { keys: string[]; className?: string }) {
  return (
    <span className={`inline-flex gap-1 ${className}`}>
      {keys.map((k) => (
        <kbd
          key={k}
          className="inline-flex h-5 min-w-5 items-center justify-center rounded border border-current/25 px-1 font-mono text-[11px] leading-none opacity-70"
        >
          {k}
        </kbd>
      ))}
    </span>
  )
}

export const buttonPrimary =
  'inline-flex h-9 items-center gap-3 rounded-lg bg-fg px-4 text-sm font-medium text-canvas transition-colors duration-150 ease-out hover:bg-white active:scale-[0.98]'

export const buttonSecondary =
  'inline-flex h-9 items-center gap-3 rounded-lg border border-line-strong bg-raised px-4 text-sm font-medium text-fg transition-colors duration-150 ease-out hover:bg-[#2b2b2e] active:scale-[0.98]'

export const buttonQuiet =
  'inline-flex h-8 items-center rounded-lg px-3 text-sm text-fg-2 transition-colors duration-150 ease-out hover:bg-raised hover:text-fg'
