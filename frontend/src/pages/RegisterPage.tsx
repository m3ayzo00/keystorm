import { Link, useLocation } from 'react-router'
import { toast } from 'sonner'
import { AccountFrame } from '../components/layout/AccountFrame'
import { Button } from '../components/ui/Button'
import { Notice } from '../components/ui/Notice'
import { TextField } from '../components/ui/TextField'
import { useAuth } from '../context/AuthContext'
import { useAccountForm } from '../hooks/useAccountForm'
import { usePageTitle } from '../hooks/usePageTitle'
import { registerSchema } from '../utils/accountForms'

export function RegisterPage() {
  usePageTitle('Create an account')
  const { register } = useAuth()
  const { search } = useLocation()

  const form = useAccountForm(registerSchema, { name: '', email: '', password: '', password_confirmation: '' }, async (values) => {
    const user = await register(values)
    toast.success(`Welcome, ${user.name}. Your account is ready`)
  })

  return (
    <AccountFrame
      title="Create an account"
      intro="You need one to buy, so your keys stay yours."
      footer={
        <>
          Already have an account?{' '}
          <Link to={`/login${search}`} className="font-bold text-ink underline underline-offset-4">
            Log in
          </Link>
        </>
      }
    >
      <Notice className="mb-5">This is a demo. Use a password that you do not use anywhere else.</Notice>
      {form.problem && (
        <Notice tone="error" className="mb-5">
          {form.problem}
        </Notice>
      )}
      <form noValidate onSubmit={form.submit} className="space-y-5">
        <TextField label="Name" autoComplete="name" {...form.field('name')} />
        <TextField label="Email" type="email" autoComplete="email" {...form.field('email')} />
        <TextField label="Password" type="password" autoComplete="new-password" hint="At least 8 characters, with a letter and a number" {...form.field('password')} />
        <TextField label="Repeat password" type="password" autoComplete="new-password" {...form.field('password_confirmation')} />
        <Button type="submit" look="action" size="lg" className="w-full" loading={form.isSending}>
          Create account
        </Button>
      </form>
    </AccountFrame>
  )
}
