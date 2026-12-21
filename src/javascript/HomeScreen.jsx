import React from 'react'

import { ArticleCard, BrandCard } from './bits.jsx'
import { Screen } from './Status.jsx'
import { useApi } from './useApi'
import { fetchArticles, fetchBrands } from './api'
import { paths } from './router'

// Главная, как на сайте: лид, «изнанка», лента брендов, приглашение в калибровку и свежие статьи
export default function HomeScreen() {
  const brands = useApi(() => fetchBrands({ featured: true }), [])
  const articles = useApi(() => fetchArticles({ perPage: 6 }), [])

  return (
    <div className="iz-home">
      <h1 className="iz-visually-hidden">Изнанка — медиа о малых российских брендах неформальной одежды</h1>
      <p className="iz-home__lead">
        «Изнанка» — медиа о малых российских брендах неформальной одежды. Разбираем вещи в деталях — от кроя до
        последнего шва — и знакомим с людьми, которые их создают. Увидел вещь, которая зацепила? Здесь можно узнать,
        кто её сшил и где её найти.
      </p>
      <p className="iz-home__wordmark" aria-hidden="true">
        изнанка
      </p>

      <section className="iz-home__section" aria-labelledby="home-brands">
        <h2 className="iz-title iz-home__title" id="home-brands">
          бренды
        </h2>
        <Screen state={brands} label="Загружаем бренды…">
          {(data) => (
            <div className="iz-shelf">
              {data.brands.map((brand, index) => (
                <BrandCard key={brand.slug} brand={brand} index={index} />
              ))}
            </div>
          )}
        </Screen>
        <a className="iz-more" href={paths.brands}>
          Все бренды →
        </a>
      </section>

      <a className="iz-teaser" href={paths.calibration}>
        <span className="iz-title iz-teaser__title">калибровка</span>
        <span className="iz-teaser__text">Смахивай вещи: вправо — нравится, влево — нет</span>
        <span className="iz-teaser__go">Начать →</span>
      </a>

      <section className="iz-home__section" aria-labelledby="home-articles">
        <h2 className="iz-title iz-home__title" id="home-articles">
          статьи
        </h2>
        <Screen state={articles} label="Загружаем статьи…">
          {(data) => (
            <div className="iz-list">
              {data.articles.map((article) => (
                <ArticleCard key={article.slug} article={article} />
              ))}
            </div>
          )}
        </Screen>
        <a className="iz-more" href={paths.articles}>
          Все материалы →
        </a>
      </section>
    </div>
  )
}
