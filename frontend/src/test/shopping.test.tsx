import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { fail, server } from './server'
import { ada, makeOrder, makeProduct, shop } from './shop'
import { visit } from './visit'

const main = () => within(screen.getByRole('main'))

describe('homepage', () => {
  it('shows the blocks in the order that the API gives', async () => {
    visit('/')
    await screen.findByRole('region', { name: 'Popular platforms' })
    expect(main().getAllByRole('region').map((region) => region.getAttribute('aria-label') ?? within(region).getByRole('heading', { level: 2 }).textContent)).toEqual([
      'Highlights',
      'Best-selling games',
      'Featured deals',
      'Popular platforms',
    ])
    expect(await main().findByRole('link', { name: /Big worlds/ })).toHaveAttribute('href', '/store?sort=discount')
    expect(await main().findByRole('link', { name: /Steam\s*2 products/ })).toHaveAttribute('href', '/store?platforms=steam')
  })

  it('keeps working when one block fails, and that block can be tried again', async () => {
    server.use(http.get('/api/deals', () => fail(500, 'boom'), { once: true }))
    const { user } = visit('/')
    const deals = await screen.findByRole('region', { name: 'Featured deals' })
    expect(await within(deals).findByRole('alert')).toHaveTextContent('Something went wrong on our side')
    expect(await screen.findByRole('link', { name: 'Minecraft' })).toBeVisible()

    await user.click(within(deals).getByRole('button', { name: 'Try again' }))
    expect(await within(deals).findByRole('link', { name: 'Forza Horizon 5' })).toBeVisible()
  })

  it('shows loading shapes first and hides an empty block', async () => {
    server.use(http.get('/api/deals', () => HttpResponse.json({ data: [] })))
    visit('/')
    expect(await screen.findAllByRole('status', { name: '' })).not.toHaveLength(0)
    await screen.findByRole('link', { name: 'Minecraft' })
    await waitFor(() => expect(screen.queryByRole('region', { name: 'Featured deals' })).not.toBeInTheDocument())
  })
})

describe('product cards', () => {
  it('shows price, old price, discount, platform, region and availability', async () => {
    visit('/store')
    const card = (await screen.findByRole('link', { name: 'Minecraft' })).closest('article')!
    for (const text of ['€15.83', '€29.99', '-47%', 'Steam', 'Global', 'In stock']) expect(within(card).getByText(text)).toBeInTheDocument()
    const soldOut = screen.getByRole('link', { name: 'Sold Out Game' }).closest('article')!
    expect(within(soldOut).getByText('Sold out')).toBeInTheDocument()
  })
})

describe('store', () => {
  it('filters by platform and keeps the choice in the address', async () => {
    const { user, address } = visit('/store')
    await screen.findByRole('link', { name: 'Minecraft' })
    await user.click(await screen.findByRole('checkbox', { name: /Xbox/ }))
    await waitFor(() => expect(screen.queryByRole('link', { name: 'Minecraft' })).not.toBeInTheDocument())
    expect(screen.getByText('1 product found')).toBeInTheDocument()
    expect(address()).toBe('/store?platforms=xbox')

    await user.click(screen.getByRole('button', { name: 'Clear all' }))
    expect(await screen.findByRole('link', { name: 'Minecraft' })).toBeInTheDocument()
    expect(address()).toBe('/store')
  })

  it('goes back to page 1 when the sorting changes', async () => {
    const { user, address } = visit('/store?platforms=steam&page=2')
    await user.selectOptions(await screen.findByRole('combobox', { name: 'Sort by' }), 'price_asc')
    expect(address()).toBe('/store?platforms=steam&sort=price_asc')
  })

  it('checks the price range before it asks the server', async () => {
    const { user, address } = visit('/store')
    await user.type(await screen.findByLabelText('From (€)'), '30')
    await user.type(screen.getByLabelText('To (€)'), '10')
    await user.click(screen.getByRole('button', { name: 'Apply price' }))
    expect(screen.getByRole('alert')).toHaveTextContent('above the highest price')
    expect(address()).toBe('/store')

    await user.clear(screen.getByLabelText('To (€)'))
    await user.type(screen.getByLabelText('To (€)'), '60')
    await user.click(screen.getByRole('button', { name: 'Apply price' }))
    expect(address()).toBe('/store?min_price=30&max_price=60')
  })

  it('has page links that keep the filters, and explains a page that does not exist', async () => {
    server.use(
      http.get('/api/products', ({ request }) => {
        const current = Number(new URL(request.url).searchParams.get('page') ?? 1)
        return HttpResponse.json({ data: current <= 3 ? [makeProduct()] : [], meta: { current_page: current, last_page: 3, per_page: 20, total: 46 } })
      }),
    )
    const { user, address } = visit('/store?types=game')
    await user.click(await screen.findByRole('link', { name: 'Page 3' }))
    expect(address()).toBe('/store?types=game&page=3')
    await waitFor(() => expect(screen.queryByRole('link', { name: 'Next page' })).not.toBeInTheDocument())

    document.body.innerHTML = ''
    visit('/store?page=99')
    expect(await screen.findByText('This page does not exist')).toBeInTheDocument()
  })

  it('shows an empty message and an error message', async () => {
    visit('/search?q=zzzz')
    expect(await screen.findByText('No products found')).toBeInTheDocument()

    document.body.innerHTML = ''
    server.use(http.get('/api/products', () => HttpResponse.error()))
    visit('/store')
    expect(await screen.findByText(/cannot reach the shop/)).toBeInTheDocument()
  })
})

describe('search', () => {
  const field = () => screen.findByRole('combobox', { name: /Search/ })

  it('suggests products for a typing mistake and opens one with the keyboard', async () => {
    const { user, address } = visit('/about')
    await user.type(await field(), 'Minecrft')
    expect(await screen.findByRole('option', { name: /Minecraft/ })).toBeInTheDocument()
    expect(screen.getByText('No exact match. Did you mean:')).toBeInTheDocument()

    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('option', { name: /Minecraft/ })).toHaveAttribute('aria-selected', 'true')
    await user.keyboard('{Enter}')
    expect(address()).toBe('/product/minecraft')
  })

  it('opens the results page with Enter, and closes the list with Escape', async () => {
    const { user, address } = visit('/about')
    await user.type(await field(), 'forza')
    await screen.findByRole('option', { name: /Forza/ })
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('option', { name: /Forza/ })).not.toBeInTheDocument()
    await user.keyboard('{Enter}')
    expect(address()).toBe('/search?q=forza')
    expect(await screen.findByRole('heading', { name: 'Results for “forza”' })).toBeInTheDocument()
  })

  it('waits until the typing stops before it asks the server', async () => {
    const asked: string[] = []
    server.events.on('request:start', ({ request }) => {
      const url = new URL(request.url)
      if (url.pathname === '/api/search') asked.push(url.searchParams.get('q')!)
    })
    const { user } = visit('/about')
    await user.type(await field(), 'forza')
    await screen.findByRole('option', { name: /Forza/ })
    server.events.removeAllListeners()
    expect(asked).toEqual(['forza'])
  })

  it('has a clear button and a message when nothing is found', async () => {
    const { user } = visit('/about')
    await user.type(await field(), 'zzzz')
    expect(await screen.findByText(/Nothing found for “zzzz”/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(await field()).toHaveValue('')
    expect(await field()).toHaveFocus()
  })

  it('does nothing for an empty search', async () => {
    const { user, address } = visit('/about')
    await user.type(await field(), '   {Enter}')
    expect(address()).toBe('/about')
  })
})

describe('product page', () => {
  it('shows the details and every offer, and blocks a sold out seller', async () => {
    visit('/product/minecraft')
    expect(await screen.findByRole('heading', { level: 1, name: 'Minecraft' })).toBeInTheDocument()
    expect(screen.getByText('English, Lithuanian')).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: 'Buy now from KeyNorth' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Buy now from Bitwise Games' })).toBeDisabled()
    // The cheapest offer is sold out, so the featured one is the cheapest that can be bought.
    expect(within(screen.getByRole('region', { name: 'Best offer' })).getByText('Second Save')).toBeInTheDocument()
  })

  it('puts the chosen offer in the cart', async () => {
    const { user, address } = visit('/product/minecraft')
    await user.click(await screen.findByRole('button', { name: 'Add to cart from KeyNorth' }))
    expect(await screen.findByText('Minecraft is in your cart')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Cart, 1 item' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Buy now from KeyNorth' }))
    await waitFor(() => expect(address()).toBe('/cart'))
    expect(shop.lines.map((line) => line.offerId)).toEqual([12, 12])
  })

  it('says why adding did not work', async () => {
    server.use(http.post('/api/cart/items', () => fail(409, 'This offer is sold out.', { code: 'out_of_stock' })))
    const { user } = visit('/product/minecraft')
    await user.click(await screen.findByRole('button', { name: 'Add to cart from KeyNorth' }))
    expect(await screen.findByText('This offer is sold out.')).toBeInTheDocument()
  })

  it('explains an unknown product', async () => {
    visit('/product/nothing')
    expect(await screen.findByText('We do not have this product')).toBeInTheDocument()
  })
})

describe('cart', () => {
  it('changes the quantity up to the stock, updates the total and removes a product', async () => {
    shop.lines = [{ offerId: 12, quantity: 2 }]
    const { user } = visit('/cart')
    expect(await screen.findByLabelText('Subtotal €33.50')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'One more' }))
    expect(await screen.findByLabelText('Subtotal €50.25')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'One more' })).toBeDisabled() // only 3 in stock

    await user.click(screen.getByRole('button', { name: 'Remove Minecraft' }))
    expect(await screen.findByText('Your cart is empty')).toBeInTheDocument()
    expect(screen.getByText('Minecraft was removed from your cart')).toBeInTheDocument()
  })
})

describe('checkout', () => {
  it('sends a guest to the login page and back to checkout', async () => {
    shop.lines = [{ offerId: 11, quantity: 1 }]
    const { user, address } = visit('/checkout')
    await user.type(await screen.findByLabelText('Email'), 'ada@example.test')
    expect(address()).toBe('/login?next=%2Fcheckout')
    await user.type(screen.getByLabelText('Password'), 'demo-pass-1')
    await user.click(main().getByRole('button', { name: 'Log in' }))
    expect(await screen.findByRole('button', { name: 'Pay €15.83 (demo)' })).toBeInTheDocument()
  })

  it('keeps the cart after a declined payment and then pays with a new attempt', async () => {
    shop.user = ada
    shop.lines = [{ offerId: 11, quantity: 1 }]
    const { user, address } = visit('/checkout')
    await user.click(await screen.findByRole('radio', { name: /declined/ }))
    await user.click(screen.getByRole('button', { name: /^Pay/ }))
    expect(await screen.findByText('Payment failed')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Cart, 1 item' })).toBeInTheDocument()

    await user.click(screen.getByRole('radio', { name: /works/ }))
    await user.click(screen.getByRole('button', { name: /^Pay/ }))
    expect(await screen.findByText('Thank you, your order is ready')).toBeInTheDocument()
    expect(address()).toBe('/orders/KS-TEST1')
    expect(new Set(shop.checkoutKeys).size).toBe(2)
  })

  it('reuses the same attempt when the connection drops, so nothing is bought twice', async () => {
    shop.user = ada
    shop.lines = [{ offerId: 11, quantity: 1 }]
    const sent: string[] = []
    server.use(
      http.post<never, { idempotency_key: string }>('/api/checkout', async ({ request }) => {
        sent.push((await request.json()).idempotency_key)
        return HttpResponse.error()
      }),
    )
    const { user } = visit('/checkout')
    await user.click(await screen.findByRole('button', { name: /^Pay/ }))
    await screen.findByText(/cannot reach the shop/)
    await user.click(screen.getByRole('button', { name: /^Pay/ }))
    await waitFor(() => expect(sent).toHaveLength(2))
    expect(sent[0]).toBe(sent[1])
  })
})

describe('orders', () => {
  it('hides a key until the buyer wants to see it, and copies it', async () => {
    shop.user = ada
    shop.orders = [makeOrder()]
    const { user } = visit('/orders')
    await user.click(await screen.findByRole('link', { name: 'Order KS-TEST1' }))
    const key = await screen.findByTestId('demo-key')
    expect(key).not.toHaveTextContent('DEMO')
    await user.click(screen.getByRole('button', { name: 'Show key 1' }))
    expect(key).toHaveTextContent('DEMO-AAAAA-BBBBB-CCCCC')
    await user.click(screen.getByRole('button', { name: 'Copy key 1' }))
    expect(await navigator.clipboard.readText()).toBe('DEMO-AAAAA-BBBBB-CCCCC')
  })

  it('has a message when there are no orders', async () => {
    shop.user = ada
    visit('/orders')
    expect(await screen.findByText('No orders yet')).toBeInTheDocument()
  })
})
