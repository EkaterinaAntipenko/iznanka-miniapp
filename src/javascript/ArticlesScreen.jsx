import React, { useEffect, useState } from 'react'

import { ArticleCard, Chips } from './bits.jsx'
import { ErrorState, Loading } from './Status.jsx'
import { useApi } from './useApi'
import { fetchArticles } from './api'

// Все статьи: фильтр по теме и «Показать ещё» — API отдаёт статьи страницами
export default function ArticlesScreen() {
  const [topic, setTopic] = useState('')
  const [page, setPage] = useState(1)
  const [articles, setArticles] = useState([])
  const state = useApi(() => fetchArticles({ topic, page }), [topic, page])

  // первая страница заменяет список, следующие дописываются в конец
  useEffect(() => {
    if (!state.data) return
    setArticles((list) => (state.data.page === 1 ? state.data.articles : [...list, ...state.data.articles]))
  }, [state.data])

  function chooseTopic(value) {
    setTopic(value)
    setPage(1)
  }

  const data = state.data
  const more = state.status === 'ready' && data.page < data.pages

  return (
    <div className="iz-page">
      <h1 className="iz-title iz-page__title">статьи</h1>
      {data ? (
        <Chips label="Темы статей" options={[['', 'Все'], ...Object.entries(data.topics)]} value={topic} onChange={chooseTopic} />
      ) : null}

      <div className="iz-list">
        {articles.map((article) => (
          <ArticleCard key={article.slug} article={article} />
        ))}
      </div>

      {state.status === 'loading' ? <Loading label="Загружаем статьи…" /> : null}
      {state.status === 'error' ? <ErrorState error={state.error} onRetry={state.reload} /> : null}
      {state.status === 'ready' && articles.length === 0 ? <p className="iz-status">Статей на эту тему пока нет</p> : null}
      {more ? (
        <button type="button" className="iz-button iz-page__more" onClick={() => setPage((value) => value + 1)}>
          Показать ещё
        </button>
      ) : null}
    </div>
  )
}
