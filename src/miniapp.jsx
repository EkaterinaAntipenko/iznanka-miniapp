import './miniapp.css'

import React from 'react'
import { createRoot } from 'react-dom/client'

import App from './javascript/App.jsx'
import { initVk } from './javascript/vk'

document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('reactComponentRoot')
  const root = createRoot(container)
  root.render(<App />)
  initVk()
})
