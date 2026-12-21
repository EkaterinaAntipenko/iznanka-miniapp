import React from 'react'

import Logo from './Logo.jsx'
import { paths } from './router'
import { SITE_URL } from './config'

const TABS = [
  { section: 'home', label: 'Главная', href: paths.home },
  { section: 'articles', label: 'Статьи', href: paths.articles },
  { section: 'brands', label: 'Бренды', href: paths.brands },
  { section: 'calibration', label: 'Калибровка', href: paths.calibration }
]

// Карточка вещи открывается из калибровки — в меню подсвечена калибровка
const TAB_OF = { items: 'calibration' }

// Каркас мини-аппа: шапка с логотипом, экран, подвал и нижнее меню разделов
export default function Shell({ section, footer = true, children }) {
  const current = TAB_OF[section] || section

  return (
    <div className="iz-app">
      <header className="iz-header">
        <a href={paths.home} className="iz-header__logo" aria-label="Изнанка — на главную">
          <Logo />
        </a>
      </header>

      <main className="iz-main">{children}</main>

      {footer ? (
        <footer className="iz-footer">
          <p className="iz-footer__slogan">Независимое медиа о российских брендах и людях за ними</p>
          <a className="iz-footer__site" href={SITE_URL} target="_blank" rel="noopener noreferrer">
            Открыть сайт →
          </a>
          <p className="iz-footer__wordmark" aria-hidden="true">
            изнанка
          </p>
        </footer>
      ) : null}

      <nav className="iz-tabbar" aria-label="Разделы">
        {TABS.map((tab) => (
          <a
            key={tab.section}
            href={tab.href}
            className={`iz-tabbar__link${current === tab.section ? ' is-active' : ''}`}
            aria-current={current === tab.section ? 'page' : undefined}
          >
            {tab.label}
          </a>
        ))}
      </nav>
    </div>
  )
}
