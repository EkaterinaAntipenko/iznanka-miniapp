import { API_ROOT } from './config'

// API «Изнанки» только для чтения — описание в docs/api-v1.md
export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request(path, params = {}) {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') query.set(key, value)
  })
  const url = `${API_ROOT}${path}${query.toString() ? `?${query}` : ''}`

  let response
  try {
    response = await fetch(url, { headers: { Accept: 'application/json' } })
  } catch {
    throw new ApiError('Не получилось связаться с «Изнанкой». Проверьте интернет и попробуйте ещё раз.', 0)
  }

  if (response.status === 404) throw new ApiError('Такой страницы нет.', 404)
  if (!response.ok) throw new ApiError(`Сервер ответил ошибкой (${response.status}).`, response.status)

  try {
    return await response.json()
  } catch {
    throw new ApiError('Сервер прислал непонятный ответ.', response.status)
  }
}

export function fetchArticles({ topic, brand, featured, page = 1, perPage = 10 } = {}) {
  return request('/articles', { topic, brand, featured, page, per_page: perPage })
}

export function fetchArticle(slug) {
  return request(`/articles/${encodeURIComponent(slug)}`)
}

export function fetchBrands({ category, featured } = {}) {
  return request('/brands', { category, featured })
}

export function fetchBrand(slug) {
  return request(`/brands/${encodeURIComponent(slug)}`)
}

export function fetchItems({ brand, category, calibration, page = 1, perPage = 100 } = {}) {
  return request('/items', { brand, category, calibration, page, per_page: perPage })
}

export function fetchItem(slug) {
  return request(`/items/${encodeURIComponent(slug)}`)
}

// Все вещи сразу — запас для калибровки. API отдаёт их страницами по 100
export async function fetchAllItems() {
  const first = await fetchItems({ perPage: 100 })
  const rest = await Promise.all(
    Array.from({ length: Math.max(first.pages - 1, 0) }, (_, index) => fetchItems({ page: index + 2, perPage: 100 }))
  )
  return [first, ...rest].flatMap((payload) => payload.items)
}
