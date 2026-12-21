import React from 'react'

import Photo from './Photo.jsx'
import { BackLink, Sections } from './bits.jsx'
import { Screen } from './Status.jsx'
import { useApi } from './useApi'
import { fetchArticle } from './api'
import { paths } from './router'
import { longDate, plural } from './format'

export default function ArticleScreen({ slug }) {
  const state = useApi(() => fetchArticle(slug), [slug])

  return (
    <>
      <BackLink fallback={paths.articles}>← Статьи</BackLink>
      <Screen state={state} label="Загружаем статью…">
        {(article) => (
          <article className="iz-article">
            <p className="iz-label">{article.topic_name}</p>
            <h1 className="iz-article__title">{article.title}</h1>
            {article.subtitle ? <p className="iz-article__subtitle">{article.subtitle}</p> : null}
            <p className="iz-article__meta">
              {article.brand ? <a href={paths.brand(article.brand.slug)}>{article.brand.name}</a> : null}
              <time dateTime={article.published_on}>{longDate(article.published_on)}</time>
              {article.reading_time ? <span>{plural(article.reading_time, 'минута', 'минуты', 'минут')}</span> : null}
            </p>
            {article.cover_url ? <Photo src={article.cover_url} className="iz-article__cover" eager /> : null}
            <Sections sections={article.sections} />
            {article.credits ? <p className="iz-article__credits">{article.credits}</p> : null}
            <a className="iz-button" href={article.url} target="_blank" rel="noopener noreferrer">
              Читать на сайте
            </a>
          </article>
        )}
      </Screen>
    </>
  )
}
