import type { ReactNode } from 'react'

export function JournalSpread({
  id,
  title,
  description,
  visual,
  children,
  gallery,
  footerAction,
}: {
  id?: string
  title: string
  description: string
  visual: ReactNode
  children?: ReactNode
  gallery?: ReactNode
  footerAction?: ReactNode
}) {
  return (
    <article className="journal-spread" id={id} tabIndex={id ? -1 : undefined}>
      <div className="journal-media">
        <div className="journal-visual">{visual}</div>
      </div>
      <div className="journal-copy">
        <h2>{title}</h2>
        <p>{description}</p>
        {children && <div className="journal-actions">{children}</div>}
      </div>
      {gallery}
      {footerAction && <footer className="journal-footer">{footerAction}</footer>}
    </article>
  )
}
