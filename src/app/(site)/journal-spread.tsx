import type { ReactNode } from 'react'

export function JournalSpread({
  id,
  title,
  description,
  visual,
  visualCaption,
  children,
  footerAction,
}: {
  id?: string
  title: string
  description: string
  visual: ReactNode
  visualCaption?: ReactNode
  children?: ReactNode
  footerAction?: ReactNode
}) {
  return (
    <article className="journal-spread" id={id} tabIndex={id ? -1 : undefined}>
      <div className="journal-media">
        <div className="journal-visual">{visual}</div>
        {visualCaption}
      </div>
      <div className="journal-copy">
        <h2>{title}</h2>
        <p>{description}</p>
        {children && <div className="journal-actions">{children}</div>}
      </div>
      {footerAction && <footer className="journal-footer">{footerAction}</footer>}
    </article>
  )
}
