# Мини-апп «Изнанки» для ВКонтакте

«Изнанка» — медиа о малых российских брендах неформальной одежды. Это мини-апп для ВКонтакте: главная, статьи, бренды, калибровка (вещи смахивают, как в Tinder) и карточки вещей. Данные он берёт из API сайта «Изнанки» — это отдельный репозиторий [iznanka](https://github.com/EkaterinaAntipenko/iznanka), описание API — в [docs/api-v1.md](https://github.com/EkaterinaAntipenko/iznanka/blob/main/docs/api-v1.md). Сам мини-апп ничего не записывает.

Сделан на [static-site-boilerplate](https://github.com/ZakharDay/static-site-boilerplate): webpack, React, PostCSS.

## Как запустить

Нужны Node.js и запущенный сайт «Изнанки» на http://localhost:3000.

```
yarn
yarn start
```

Откроется http://localhost:5173 — мини-апп с данными с http://localhost:3000. Этот адрес сайт разрешает по умолчанию.

## Как собрать

```
API_BASE_URL=https://адрес-сайта yarn build
```

Сборка ложится в `docs/`. Её можно выложить на GitHub Pages (Settings → Pages → ветка `main`, папка `/docs`) или на хостинг ВК, а получившийся адрес указать в настройках мини-аппа ВКонтакте. Без `API_BASE_URL` мини-апп ходит к сайту на http://localhost:3000 — так он работает только на своём компьютере.

Адрес, с которого открыт мини-апп, нужно добавить на сервере сайта в переменную `MINIAPP_ORIGINS` — иначе браузер не даст читать API (CORS).

## Устройство

- `src/miniapp.jsx` — точка входа: стили, React и VK Bridge.
- `src/javascript/router.js` — экраны по адресу после `#`: `#/articles/slug`, `#/brands/slug`, `#/calibration`, `#/items/slug`.
- `src/javascript/api.js` — запросы к API, `useApi.js` — загрузка и ошибка на экране.
- `src/javascript/*Screen.jsx` — экраны, `Deck.jsx` — колода калибровки.
- `src/stylesheets` — стили по разделам, как в шаблоне.
