import { Link, useLocation } from 'react-router'
import { toast } from 'sonner'
import { AccountFrame } from '../components/layout/AccountFrame'
import { Button } from '../components/ui/Button'
import { Notice } from '../components/ui/Notice'
import { TextField } from '../components/ui/TextField'
import { useAuth } from '../context/AuthContext'
import { useAccountForm } from '../hooks/useAccountForm'
import { usePageTitle } from '../hooks/usePageTitle'
import { loginSchema } from '../utils/accountForms'

export function LoginPage() {
  usePageTitle('Log in')
  const { login } = useAuth()
  const { search } = useLocation()
  const next = new URLSearchParams(search).get('next')

  // GuestRoute sends the visitor on to the right page as soon as the login worked.
  const form = useAccountForm(loginSchema, { email: '', password: '' }, async (values) => {
    const user = await login(values)
    toast.success(`Welcome back, ${user.name}`)
  })

  return (
    <AccountFrame
      title="Log in"
      intro="See your orders and your keys."
      footer={
        <>
          New here?{' '}
          <Link to={`/register${search}`} className="font-bold text-ink underline underline-offset-4">
            Create an account
          </Link>
        </>
      }
    >
      {next?.startsWith('/checkout') && <Notice className="mb-5">Log in to finish your order. Your cart comes with you.</Notice>}
      {form.problem && (
        <Notice tone="error" className="mb-5">
          {form.problem}
        </Notice>
      )}
      <form noValidate onSubmit={form.submit} className="space-y-5">
        <TextField label="Email" type="email" autoComplete="email" {...form.field('email')} />
        <TextField label="Password" type="password" autoComplete="current-password" {...form.field('password')} />
        <Button type="submit" look="action" size="lg" className="w-full" loading={form.isSending}>
          Log in
        </Button>
      </form>
    </AccountFrame>
  )
}
