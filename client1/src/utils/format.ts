export function formatPrice(price: number) {
  return price >= 1000
    ? price.toLocaleString(undefined, { maximumFractionDigits: 2 })
    : price.toFixed(2)
}

export function formatPercent(value: number) {
  return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`
}

export function formatCurrency(value: number) {
  return value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
