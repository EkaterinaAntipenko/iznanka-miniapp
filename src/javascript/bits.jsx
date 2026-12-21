import React from 'react'

import Photo from './Photo.jsx'
import { paths, previousPath } from './router'
import { number, shortDate } from './format'

// Карточка статьи, как на сайте: целиком ссылка — фото, тема, название, бренд и дата
export function ArticleCard({ article }) {
  return (
    <a className="iz-article-card" href={paths.article(article.slug)}>
      <Photo src={article.cover_url} className="iz-article-card__photo" />
      <span className="iz-label iz-article-card__topic">{article.topic_name}</span>
      <span className="iz-article-card__title">{article.title}</span>
      {article.subtitle ? <span className="iz-article-card__subtitle">{article.subtitle}</span> : null}
      <span className="iz-article-card__meta">
        <span>{article.brand?.name}</span>
        <time dateTime={article.published_on}>{shortDate(article.published_on)}</time>
      </span>
    </a>
  )
}

// Бренд на главной — карточка в ленте, которую листают вбок
export function BrandCard({ brand, index }) {
  return (
    <a className="iz-brand-card" href={paths.brand(brand.slug)}>
      <span className="iz-brand-card__number">{number(index)}</span>
      <span className="iz-brand-card__name">
        {brand.name} {brand.category ? <span className="iz-brand-card__category">[{brand.category}]</span> : null}
      </span>
      <Photo src={brand.cover_url} alt={brand.name} className="iz-brand-card__photo" />
    </a>
  )
}

// Бренд в списке брендов: номер, название, категория и город, лого
export function BrandRow({ brand, index }) {
  return (
    <li>
      <a className="iz-brand-row" href={paths.brand(brand.slug)}>
        <span className="iz-brand-row__number">{number(index)}</span>
        <span className="iz-brand-row__text">
          <span className="iz-brand-row__name">{brand.name}</span>
          <span className="iz-brand-row__meta">{[brand.category, brand.city].filter(Boolean).join(' · ')}</span>
        </span>
        <Photo src={brand.logo_url} contain className="iz-brand-row__logo" />
      </a>
    </li>
  )
}

export function ItemCard({ item }) {
  return (
    <a className="iz-item-card" href={paths.item(item.slug)}>
      <Photo src={item.photo_url} alt={item.name} contain className="iz-item-card__photo" />
      <span className="iz-item-card__name">{item.name}</span>
      <span className="iz-label iz-item-card__category">{item.category_name}</span>
    </a>
  )
}

// Фильтры кнопками, как на мобильной версии сайта: options — пары [значение, подпись]
export function Chips({ label, options, value, onChange }) {
  return (
    <div className="iz-chips" role="group" aria-label={label}>
      {options.map(([key, title]) => (
        <button
          key={key || 'all'}
          type="button"
          className={`iz-chip${value === key ? ' is-active' : ''}`}
          aria-pressed={value === key}
          onClick={() => onChange(key)}
        >
          {title}
        </button>
      ))}
    </div>
  )
}

// Разделы статьи или «О бренде». Абзацы приходят готовым HTML: сервер уже экранировал текст
export function Sections({ sections }) {
  return sections.map((section, index) => (
    <section className="iz-section" key={index}>
      {section.show_heading ? <h2 className="iz-section__title">{section.title}</h2> : null}
      {section.paragraphs_html.map((html, paragraph) => (
        <p className="iz-section__text" key={paragraph} dangerouslySetInnerHTML={{ __html: html }} />
      ))}
      {section.image_url ? (
        <figure className="iz-section__figure">
          <img src={section.image_url} alt="" loading="lazy" decoding="async" />
          {section.caption ? <figcaption>{section.caption}</figcaption> : null}
        </figure>
      ) : null}
    </section>
  ))
}

// «Назад» — на предыдущий экран мини-аппа, а если его нет — в раздел
export function BackLink({ fallback, children }) {
  return (
    <a className="iz-back" href={previousPath(fallback)}>
      {children}
    </a>
  )
}
