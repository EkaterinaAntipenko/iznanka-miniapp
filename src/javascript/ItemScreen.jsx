import React, { useState } from 'react'

import Photo from './Photo.jsx'
import { BackLink } from './bits.jsx'
import { Screen } from './Status.jsx'
import { useApi } from './useApi'
import { fetchItem } from './api'
import { paths } from './router'
import { number } from './format'

// Строки блока «Материал»; пустое поле пишется как «-», как на сайте
const MATERIAL = [
  ['material', 'Материал'],
  ['print', 'Принт'],
  ['pattern', 'Лекала'],
  ['gender', 'Пол'],
  ['color', 'Цвет']
]

// Карточка вещи из калибровки: галерея, «На сайт бренда» и раскрывающиеся блоки
export default function ItemScreen({ slug }) {
  const state = useApi(() => fetchItem(slug), [slug])

  return (
    <>
      <BackLink fallback={paths.calibration}>← Назад</BackLink>
      <Screen state={state} label="Загружаем вещь…">
        {(item) => (
          <article className="iz-item">
            <Gallery photos={item.gallery} name={item.name} />
            <header className="iz-item__head">
              <h1 className="iz-item__title">{item.name}</h1>
              <a className="iz-item__brand" href={paths.brand(item.brand.slug)}>
                <span>{item.brand.name}</span>
                {item.brand.logo_url ? <Photo src={item.brand.logo_url} contain className="iz-item__logo" /> : null}
              </a>
            </header>
            {item.shop_url ? (
              <a className="iz-button iz-button--fill iz-item__shop" href={item.shop_url} target="_blank" rel="noopener noreferrer">
                На сайт бренда
              </a>
            ) : null}

            <Block index={0} title="Детали">
              <Html html={item.details_html} />
            </Block>
            <Block index={1} title="Материал">
              <p>
                {MATERIAL.map(([key, label]) => (
                  <span key={key}>
                    {label} - {item.material[key] || '-'}
                    <br />
                  </span>
                ))}
              </p>
            </Block>
            <Block index={2} title="История">
              <Html html={item.story_html} />
            </Block>
          </article>
        )}
      </Screen>
    </>
  )
}

// Фото листаются вбок; счётчик показывает, какое сейчас
function Gallery({ photos, name }) {
  const [current, setCurrent] = useState(0)

  if (!photos.length) return <Photo className="iz-gallery__photo" />

  function onScroll(event) {
    const track = event.currentTarget
    setCurrent(Math.round(track.scrollLeft / track.clientWidth))
  }

  return (
    <div className="iz-gallery">
      <div className="iz-gallery__track" onScroll={onScroll}>
        {photos.map((src, index) => (
          <Photo key={src} src={src} alt={index === 0 ? name : ''} contain className="iz-gallery__photo" eager={index === 0} />
        ))}
      </div>
      {photos.length > 1 ? (
        <p className="iz-gallery__count">
          {current + 1} / {photos.length}
        </p>
      ) : null}
    </div>
  )
}

// Раскрывающийся блок: открыт сразу, как на сайте; нажатие на заголовок сворачивает
function Block({ index, title, children }) {
  return (
    <details className="iz-block" open>
      <summary className="iz-block__head">
        <span className="iz-block__number">{number(index)}</span>
        <span className="iz-block__title">{title}</span>
        <span className="iz-block__plus" aria-hidden="true">
          +
        </span>
      </summary>
      <div className="iz-block__body">{children}</div>
    </details>
  )
}

// Текст из API — готовый HTML: сервер экранировал его и превратил ссылки в теги
function Html({ html }) {
  return html ? <p dangerouslySetInnerHTML={{ __html: html }} /> : <p>-</p>
}
