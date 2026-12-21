import React from 'react'

import Deck from './Deck.jsx'
import { Screen } from './Status.jsx'
import { useApi } from './useApi'
import { fetchAllItems, fetchItems } from './api'

// Калибровка: сначала вещи, отобранные для калибровки, потом — все вещи с фото по кругу
export default function CalibrationScreen() {
  const state = useApi(() => Promise.all([fetchItems({ calibration: true }), fetchAllItems()]), [])

  return (
    <Screen state={state} label="Загружаем вещи…">
      {([selection, all]) => {
        const withPhoto = (item) => item.photo_url
        return <Deck first={selection.items.filter(withPhoto)} pool={all.filter(withPhoto)} />
      }}
    </Screen>
  )
}
