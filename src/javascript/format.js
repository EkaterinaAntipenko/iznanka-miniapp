// Русское множественное число: plural(5, 'минута', 'минуты', 'минут') → «5 минут»
export function plural(count, one, few, many) {
  const n = Math.abs(Number(count) || 0)
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return `${n} ${one}`
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} ${few}`
  return `${n} ${many}`
}

// «2026-12-17» → «17.12», как на карточках статей на сайте
export function shortDate(iso) {
  const [, month, day] = String(iso).split('-')
  return `${day}.${month}`
}

// «2026-12-17» → «17 декабря 2026»
export function longDate(iso) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).replace(' г.', '')
}

export function number(index) {
  return `${String(index).padStart(2, '0')}.`
}
