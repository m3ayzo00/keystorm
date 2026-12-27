const euro = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' })
const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
const moment = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

/** 1999 becomes €19.99 */
export const money = (cents: number) => euro.format(cents / 100)

export const date = (iso: string) => day.format(new Date(iso))
export const dateTime = (iso: string) => moment.format(new Date(iso))

/** 1 key, 2 keys */
export const count = (amount: number, one: string, many = `${one}s`) => `${amount.toLocaleString('en')} ${amount === 1 ? one : many}`

export function stockText(stock: number): string {
  if (stock === 0) return 'Sold out'
  return stock <= 5 ? `Only ${stock} left` : `${stock} in stock`
}
