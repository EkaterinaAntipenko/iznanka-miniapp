import React from 'react'

export function Loading({ label = 'Загружаем…' }) {
  return (
    <p className="iz-status" role="status">
      {label}
    </p>
  )
}

export function ErrorState({ error, onRetry }) {
  // страницы нет — повторный запрос ничего не изменит, кнопку не показываем
  const retry = onRetry && error?.status !== 404

  return (
    <div className="iz-status" role="alert">
      <p>{error?.message || 'Не получилось загрузить.'}</p>
      {retry ? (
        <button type="button" className="iz-button" onClick={onRetry}>
          Повторить
        </button>
      ) : null}
    </div>
  )
}

// Экран целиком: пока грузится — «Загружаем…», ошибка — с кнопкой «Повторить» (кроме «страницы нет»)
export function Screen({ state, label, children }) {
  if (state.status === 'error') return <ErrorState error={state.error} onRetry={state.reload} />
  if (!state.data) return <Loading label={label} />
  return children(state.data)
}
