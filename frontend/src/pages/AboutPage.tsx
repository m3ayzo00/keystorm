import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'
import { usePageTitle } from '../hooks/usePageTitle'

const STEPS = [
  ['Find a product', 'Search by name or filter by platform, region and price.'],
  ['Compare sellers', 'One product can have several offers. Look at the price, the rating and the stock.'],
  ['Pay with the simulation', 'You choose whether the pretend payment works or fails. No card is needed.'],
  ['Get your demo key', 'It appears right away and stays in My orders. Only you can see it.'],
]

export function AboutPage() {
  usePageTitle('About this project')

  return (
    <div className="shell">
      <Breadcrumbs crumbs={[{ label: 'About this project' }]} />
      <div className="max-w-3xl space-y-12">
        <header>
          <h1 className="text-3xl sm:text-4xl">About this project</h1>
          <p className="mt-4 text-lg leading-8 text-ink/90">
            Keystorm shows how a marketplace for digital game keys can work. It was built for the Eneba Internship 2027 assignment and takes its inspiration from Eneba.com. It is not a real shop
            and it is not connected to Eneba.
          </p>
        </header>
        <Section id="how-it-works" title="How buying works">
          <ol className="grid gap-4 sm:grid-cols-2">
            {STEPS.map(([title, text], index) => (
              <li key={title} className="rounded-card border border-line/50 bg-panel p-5">
                <p className="font-bold">
                  <span className="mr-2 text-mint">{index + 1}</span>
                  {title}
                </p>
                <p className="mt-1.5 text-muted">{text}</p>
              </li>
            ))}
          </ol>
        </Section>
        <Section id="what-is-real" title="What is not real">
          <p>Payments, sellers, ratings, prices and stock are made up. Every key starts with DEMO and does not work anywhere.</p>
          <p>The names of games and platforms belong to their owners. They are only used to make the demonstration easy to recognise. All pictures were drawn for this project.</p>
        </Section>
        <Section id="privacy" title="Your data">
          <p>We store your name, your email address, an unreadable (hashed) version of your password, your cart and your demo orders. There is no tracking and no advertising.</p>
          <p>
            The shop uses two necessary cookies: one keeps you logged in, the other protects forms against misuse. You do not have to use your real name, and{' '}
            <Link to="/register" className="font-bold text-ink underline underline-offset-4">
              an account
            </Link>{' '}
            works with a made-up email address too.
          </p>
        </Section>
      </div>
    </div>
  )
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="mb-4 text-2xl">
        {title}
      </h2>
      <div className="space-y-3 leading-7 text-ink/90">{children}</div>
    </section>
  )
}
