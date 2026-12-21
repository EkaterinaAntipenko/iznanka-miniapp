/* global API_BASE_URL */

// Адрес сайта с API задаётся при сборке (API_BASE_URL в webpack.common.js)
const base = API_BASE_URL.replace(/\/$/, '')

export const API_ROOT = `${base}/api/v1`
export const SITE_URL = base
