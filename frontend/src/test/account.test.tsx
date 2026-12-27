import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { fail, server } from './server'
import { ada, shop } from './shop'
import { visit } from './visit'

const main = () => within(screen.getByRole('main'))

describe('login', () => {
  it('checks the form before sending it', async () => {
    const { user } = visit('/login')
    await user.type(await screen.findByLabelText('Email'), 'nope')
    await user.click(main().getByRole('button', { name: 'Log in' }))
    expect(await screen.findByText('This does not look like an email address')).toBeInTheDocument()
    expect(screen.getByText('Enter your password')).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true')
  })

  it('shows the answer of the server for a wrong password', async () => {
    const { user, address } = visit('/login')
    await user.type(await screen.findByLabelText('Email'), 'ada@example.test')
    await user.type(screen.getByLabelText('Password'), 'wrong')
    await user.click(main().getByRole('button', { name: 'Log in' }))
    expect(await screen.findByText('The email or password is not correct.')).toBeInTheDocument()
    expect(address()).toBe('/login')
  })

  it('never sends somebody to another website after login', async () => {
    shop.user = ada
    const { address } = visit('/login?next=//evil.example/steal')
    await waitFor(() => expect(address()).toBe('/'))
  })
})

describe('registration', () => {
  const fill = async (user: ReturnType<typeof visit>['user'], repeat: string) => {
    await user.type(await screen.findByLabelText('Name'), 'Ada Player')
    await user.type(screen.getByLabelText('Email'), 'ada@example.test')
    await user.type(screen.getByLabelText('Password'), 'demo-pass-1')
    await user.type(screen.getByLabelText('Repeat password'), repeat)
    await user.click(screen.getByRole('button', { name: 'Create account' }))
  }

  it('notices two different passwords', async () => {
    const { user } = visit('/register')
    await fill(user, 'something-else-1')
    expect(await screen.findByText('The two passwords are not the same')).toBeInTheDocument()
  })

  it('creates the account and continues to the page the visitor wanted', async () => {
    const { user, address } = visit('/register?next=%2Faccount')
    await fill(user, 'demo-pass-1')
    expect(await screen.findByText('ada@example.test')).toBeInTheDocument()
    expect(address()).toBe('/account')
  })

  it('shows a server error at the right field', async () => {
    server.use(http.post('/api/register', () => fail(422, 'Invalid', { errors: { email: ['This email is already in use.'] } })))
    const { user } = visit('/register')
    await fill(user, 'demo-pass-1')
    expect(await screen.findByText('This email is already in use.')).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true')
  })
})

describe('protected pages', () => {
  it.each(['/account', '/orders', '/orders/KS-1', '/checkout'])('%s asks a guest to log in', async (path) => {
    const { address } = visit(path)
    await waitFor(() => expect(address()).toBe(`/login?next=${encodeURIComponent(path)}`))
  })

  it('asks to log in again when the session has expired', async () => {
    shop.user = ada
    server.use(http.get('/api/orders', () => fail(401, 'Unauthenticated.')))
    const { address } = visit('/orders')
    await waitFor(() => expect(address()).toBe('/login?next=%2Forders'))
  })

  it('logs out and goes home', async () => {
    shop.user = ada
    const { user, address } = visit('/account')
    const button = await screen.findByRole('button', { name: 'Log out' })
    // The protected page must be gone before the logout request leaves, or it would open the login page.
    let accountPageStillOpen: boolean | undefined
    const realFetch = window.fetch
    const spy = vi.spyOn(window, 'fetch').mockImplementation((...request) => {
      if (String(request[0]).endsWith('/logout')) accountPageStillOpen = screen.queryByText('Customer since') !== null
      return realFetch(...request)
    })
    await user.click(button)
    expect(await screen.findByText('You are logged out')).toBeInTheDocument()
    spy.mockRestore()
    expect(accountPageStillOpen).toBe(false)
    expect(address()).toBe('/')
    expect(await screen.findByRole('link', { name: 'Register' })).toBeInTheDocument()
  })
})

describe('navigation', () => {
  it('has a menu with the platforms from the API', async () => {
    const { user, address } = visit('/about')
    await user.click(await screen.findByRole('button', { name: 'Platforms' }))
    await user.click(within(screen.getByRole('navigation', { name: 'Main' })).getByRole('link', { name: /Xbox/ }))
    expect(address()).toBe('/store?platforms=xbox')
  })

  it('has a phone menu that opens and closes', async () => {
    const { user } = visit('/about')
    await user.click(await screen.findByRole('button', { name: 'Open menu' }))
    const menu = screen.getByRole('dialog', { name: 'Menu' })
    expect(within(menu).getByRole('link', { name: 'Gift cards' })).toHaveAttribute('href', '/store?types=gift_card')
    await user.click(within(menu).getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('explains an unknown address', async () => {
    visit('/does-not-exist')
    expect(await screen.findByRole('heading', { name: 'This page does not exist' })).toBeInTheDocument()
  })
})

describe('talking to the server', () => {
  it('gets a new security token and repeats the request when the old one expired', async () => {
    let tries = 0
    server.use(
      http.post('/api/login', () => {
        tries++
        if (tries === 1) return new HttpResponse(null, { status: 419 })
        shop.user = ada
        return HttpResponse.json({ data: ada })
      }),
    )
    const { user, address } = visit('/login')
    await user.type(await screen.findByLabelText('Email'), 'ada@example.test')
    await user.type(screen.getByLabelText('Password'), 'demo-pass-1')
    await user.click(main().getByRole('button', { name: 'Log in' }))
    await waitFor(() => expect(address()).toBe('/'))
    expect(tries).toBe(2)
  })
})
