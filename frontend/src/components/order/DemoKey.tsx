import { Check, Copy, Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '../ui/Button'

/** A key stays hidden until the buyer asks for it, in case somebody is looking at the screen. */
export function DemoKey({ code, position }: { code: string; position: number }) {
  const [shown, setShown] = useState(false)
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
      toast.success('Demo key copied')
    } catch {
      setShown(true)
      toast.error('Your browser did not allow copying. Select the key and copy it yourself.')
    }
  }

  return (
    <li className="flex flex-wrap items-center gap-2 rounded-control border border-dashed border-line bg-page p-2 pl-4">
      <span className="grow py-1">
        <span className="block text-xs text-muted">Demo key {position}</span>
        <code data-testid="demo-key" className="font-mono text-base font-bold tracking-wide break-all text-mint">
          {shown ? code : code.replace(/[^-]/g, '•')}
        </code>
      </span>
      <Button look="ghost" size="sm" aria-label={shown ? `Hide key ${position}` : `Show key ${position}`} onClick={() => setShown(!shown)}>
        {shown ? <EyeOff aria-hidden className="size-4" /> : <Eye aria-hidden className="size-4" />}
        {shown ? 'Hide' : 'Show'}
      </Button>
      <Button look="outline" size="sm" aria-label={`Copy key ${position}`} onClick={copy}>
        {copied ? <Check aria-hidden className="size-4 text-mint" /> : <Copy aria-hidden className="size-4" />}
        {copied ? 'Copied' : 'Copy'}
      </Button>
    </li>
  )
}
