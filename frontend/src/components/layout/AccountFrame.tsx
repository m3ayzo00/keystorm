import type { ReactNode } from 'react'

/** The centered panel of the login and register pages. */
export function AccountFrame({ title, intro, children, footer }: { title: string; intro: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="shell flex justify-center py-12 sm:py-16">
      <div className="w-full max-w-md rounded-panel border border-line bg-panel p-6 shadow-panel sm:p-9">
        <h1 className="text-3xl">{title}</h1>
        <p className="mt-2 mb-7 text-muted">{intro}</p>
        {children}
        <p className="mt-6 border-t border-line/60 pt-5 text-center text-muted">{footer}</p>
      </div>
    </div>
  )
}
