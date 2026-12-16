import type { ReactNode } from 'react'

type Props = {
  title: string
  icon?: ReactNode
  accent?: string
  className?: string
  bodyClassName?: string
  children: ReactNode
  actions?: ReactNode
  as?: 'section' | 'div' | 'aside'
  id?: string
}

/** Ventana estilo Win95/Mac OS 8 con bisel 3D y barra de título. */
export function RetroWindow({ title, icon, accent = '#00D2FF', className = '', bodyClassName = '', children, actions, as: Tag = 'div', id }: Props) {
  return (
    <Tag id={id} className={`bevel bg-panel flex min-h-0 flex-col shadow-[0_10px_30px_rgba(0,0,0,0.45)] ${className}`}>
      <header
        className="flex h-8 shrink-0 items-center gap-2 border-b-2 border-bevel-lo px-2 select-none"
        style={{ background: `linear-gradient(90deg, ${accent}26, #22262f 55%)` }}
      >
        {icon && <span className="flex h-5 w-5 items-center justify-center">{icon}</span>}
        <h2 className="truncate font-mono text-[13px] font-semibold tracking-wide text-chrome">{title}</h2>
        <div className="ml-auto flex items-center gap-1">
          {actions}
          <WinButtons />
        </div>
      </header>
      <div className={`min-h-0 flex-1 ${bodyClassName}`}>{children}</div>
    </Tag>
  )
}

function WinButtons() {
  return (
    <div className="flex gap-[3px]" aria-hidden>
      {['_', '□', '×'].map((c) => (
        <span key={c} className="bevel flex h-[18px] w-[18px] items-center justify-center bg-panel-2 font-mono text-[11px] leading-none text-muted">
          {c}
        </span>
      ))}
    </div>
  )
}
