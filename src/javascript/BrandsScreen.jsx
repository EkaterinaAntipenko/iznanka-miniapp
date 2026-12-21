import React, { useState } from 'react'

import { BrandRow, Chips } from './bits.jsx'
import { Screen } from './Status.jsx'
import { useApi } from './useApi'
import { fetchBrands } from './api'

// Все бренды с фильтром по категориям вещей, как на странице брендов сайта
export default function BrandsScreen() {
  const [category, setCategory] = useState('')
  const state = useApi(() => fetchBrands({ category }), [category])

  return (
    <div className="iz-page">
      <h1 className="iz-title iz-page__title">бренды</h1>
      {state.data ? (
        <Chips
          label="Категории вещей"
          options={[['', 'Все'], ...Object.entries(state.data.categories)]}
          value={category}
          onChange={setCategory}
        />
      ) : null}
      <Screen state={state} label="Загружаем бренды…">
        {(data) =>
          data.brands.length ? (
            <ol className="iz-brand-list">
              {data.brands.map((brand, index) => (
                <BrandRow key={brand.slug} brand={brand} index={index} />
              ))}
            </ol>
          ) : (
            <p className="iz-status">Таких вещей пока нет ни у одного бренда</p>
          )
        }
      </Screen>
    </div>
  )
}
