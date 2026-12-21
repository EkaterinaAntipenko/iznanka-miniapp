import React from 'react'

import Photo from './Photo.jsx'
import { ArticleCard, BackLink, ItemCard, Sections } from './bits.jsx'
import { Screen } from './Status.jsx'
import { useApi } from './useApi'
import { fetchBrand } from './api'
import { paths } from './router'

const FACTS = [
  ['category', 'Категория'],
  ['city', 'Город'],
  ['founder', 'Основатель'],
  ['aesthetic', 'Эстетика'],
  ['address', 'Адрес']
]

const LINKS = [
  ['website_url', 'Сайт'],
  ['telegram_url', 'Telegram'],
  ['vitrine_url', 'Витрина']
]

// Бренд: обложка, факты и ссылки, вещи, «О бренде» и статьи о нём
export default function BrandScreen({ slug }) {
  const state = useApi(() => fetchBrand(slug), [slug])

  return (
    <>
      <BackLink fallback={paths.brands}>← Бренды</BackLink>
      <Screen state={state} label="Загружаем бренд…">
        {(brand) => {
          const facts = FACTS.filter(([key]) => brand[key])
          const links = LINKS.filter(([key]) => brand[key] && brand[key] !== '#')

          return (
            <article className="iz-brand">
              <header className="iz-brand__head">
                <h1 className="iz-title iz-brand__name">{brand.name}</h1>
                {brand.logo_url ? <Photo src={brand.logo_url} contain className="iz-brand__logo" /> : null}
              </header>
              {/* без обложки большой пустой блок только отодвигает факты — пропускаем его */}
              {brand.cover_url ? <Photo src={brand.cover_url} alt={brand.name} className="iz-brand__cover" eager /> : null}

              {facts.length ? (
                <dl className="iz-facts">
                  {facts.map(([key, label]) => (
                    <div className="iz-facts__row" key={key}>
                      <dt>{label}</dt>
                      <dd>{brand[key]}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}

              {links.length ? (
                <div className="iz-brand__links">
                  {links.map(([key, label]) => (
                    <a key={key} className="iz-button" href={brand[key]} target="_blank" rel="noopener noreferrer">
                      {label}
                    </a>
                  ))}
                </div>
              ) : null}

              {brand.items.length ? (
                <section className="iz-brand__section">
                  <h2 className="iz-title iz-brand__title">вещи</h2>
                  <div className="iz-grid">
                    {brand.items.map((item) => (
                      <ItemCard key={item.slug} item={item} />
                    ))}
                  </div>
                </section>
              ) : null}

              {brand.sections.length ? (
                <section className="iz-brand__section">
                  <h2 className="iz-title iz-brand__title">о бренде</h2>
                  <Sections sections={brand.sections} />
                </section>
              ) : null}

              {brand.articles.length ? (
                <section className="iz-brand__section">
                  <h2 className="iz-title iz-brand__title">статьи</h2>
                  <div className="iz-list">
                    {brand.articles.map((article) => (
                      <ArticleCard key={article.slug} article={article} />
                    ))}
                  </div>
                </section>
              ) : null}
            </article>
          )
        }}
      </Screen>
    </>
  )
}
