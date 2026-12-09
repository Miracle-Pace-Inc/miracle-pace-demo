import type { ReactNode } from 'react'

interface PageTitleProps {
  children?: ReactNode
}

export function PageTitle({ children }: PageTitleProps) {
  return (
    <section className="bg-(--mp-brand) pt-17.5 pb-5">
      <div className="container mx-auto px-4">
        <div>{children}</div>
      </div>
    </section>
  )
}
