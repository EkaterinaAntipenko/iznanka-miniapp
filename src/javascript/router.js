// Экраны по адресу после #: так мини-апп можно открыть сразу на нужной странице,
// а кнопка «назад» телефона ведёт на предыдущий экран
export const paths = {
  home: '#/',
  articles: '#/articles',
  article: (slug) => `#/articles/${encodeURIComponent(slug)}`,
  brands: '#/brands',
  brand: (slug) => `#/brands/${encodeURIComponent(slug)}`,
  calibration: '#/calibration',
  item: (slug) => `#/items/${encodeURIComponent(slug)}`
}

export function readRoute() {
  const [section, slug] = window.location.hash
    .replace(/^#\/?/, '')
    .split('/')
    .filter(Boolean)
    .map(decodeURIComponent)
  return { section: section || 'home', slug }
}

// Предыдущий экран — для ссылки «назад». history.back() внутри ВКонтакте не годится:
// мини-апп открыт во фрейме, и шаг назад может увести со страницы VK
let previous = null

export function rememberPrevious(event) {
  previous = new URL(event.oldURL).hash || paths.home
}

export function previousPath(fallback) {
  return previous && previous !== window.location.hash ? previous : fallback
}
