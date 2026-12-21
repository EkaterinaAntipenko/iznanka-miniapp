import React, { Component, createRef } from 'react'

import Heart from './Heart.jsx'
import Photo from './Photo.jsx'
import { paths } from './router'

// Колода калибровки, как в Tinder, — та же механика, что на мобильной версии сайта
// (app/javascript/controllers/calibration_controller.js):
// — зажали карточку или начали тянуть — по бокам появляются сердечки:
//   слева разбитое («не нравится»), справа целое («нравится»); отпустили — пропадают;
// — смахнули дальше трети ширины или резко бросили вбок — карточка улетает,
//   под ней уже лежит следующая, а новая вещь из запаса ложится вниз колоды;
// — отпустили раньше — карточка возвращается. Короткое нажатие открывает вещь.
// Выбор пока не запоминаем, как и на сайте.
const HOLD = 250 // мс — столько держат карточку, чтобы появились сердечки
const START = 8 // px — с какого сдвига нажатие становится перетаскиванием
const FLING = 0.8 // px/мс — бросок вбок быстрее этого тоже считается выбором
const AWAY = 0.35 // доля ширины карточки: дальше — выбор сделан
const TILT = 10 // градусов наклона, когда карточку сдвинули на всю её ширину
const VISIBLE = 3 // карточек в колоде: верхняя, следующая и ещё одна, чтобы фото успело загрузиться

export default class Deck extends Component {
  constructor(props) {
    super(props)

    this.queue = []
    this.uid = 0
    this.top = createRef()
    this.drag = null
    this.draggedAt = 0
    this.reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    this.state = {
      cards: this.fill(props.first.map((item) => this.entry(item))),
      gone: [],
      choosing: false,
      active: null
    }
  }

  componentWillUnmount() {
    this.stop()
  }

  // Карточка в колоде — вещь со своим ключом: одна и та же вещь может вернуться по кругу
  entry(item) {
    this.uid += 1
    return { key: this.uid, item }
  }

  // Добираем колоду до VISIBLE карточек из запаса
  fill(cards, exclude = []) {
    const deck = [...cards]
    while (deck.length < VISIBLE && this.props.pool.length) {
      deck.push(this.entry(this.next([...deck.map((card) => card.item), ...exclude])))
    }
    return deck
  }

  // Следующая вещь из запаса: по кругу в случайном порядке, без тех, что уже в колоде
  next(exclude) {
    const taken = new Set(exclude.map((item) => item.slug))
    const fresh = (item) => !taken.has(item.slug)

    let index = this.queue.findIndex(fresh)
    if (index === -1) {
      // круг закончился — перемешиваем запас заново
      this.queue = shuffle([...this.props.pool])
      index = Math.max(this.queue.findIndex(fresh), 0)
    }
    return this.queue.splice(index, 1)[0]
  }

  // Нажатие запоминаем; сердечки покажем, если карточку подержат или потянут
  press = (event) => {
    if (!event.isPrimary || event.button !== 0 || this.drag) return

    this.drag = {
      pointer: event.pointerId,
      touch: event.pointerType !== 'mouse',
      startX: event.clientX,
      startY: event.clientY,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      time: event.timeStamp,
      moving: false,
      held: false
    }
    this.holdTimer = setTimeout(() => {
      if (!this.drag) return
      this.drag.held = true
      this.setState({ choosing: true })
    }, HOLD)

    // за пальцем следим по всему окну: с карточки он уходит за мгновение
    window.addEventListener('pointermove', this.move)
    window.addEventListener('pointerup', this.release)
    window.addEventListener('pointercancel', this.cancel)
  }

  // Перестаём следить за нажатием; возвращает, что успели запомнить
  stop() {
    clearTimeout(this.holdTimer)
    window.removeEventListener('pointermove', this.move)
    window.removeEventListener('pointerup', this.release)
    window.removeEventListener('pointercancel', this.cancel)
    const drag = this.drag
    this.drag = null
    return drag
  }

  move = (event) => {
    const drag = this.drag
    const card = this.top.current
    if (!drag || !card || event.pointerId !== drag.pointer) return

    const dx = event.clientX - drag.startX
    const dy = event.clientY - drag.startY

    if (!drag.moving) {
      if (Math.hypot(dx, dy) < START) return
      // пальцем вверх-вниз — это прокрутка, а не выбор
      if (drag.touch && Math.abs(dy) > Math.abs(dx)) {
        this.stop()
        this.setState({ choosing: false, active: null })
        return
      }
      drag.moving = true
      try {
        card.setPointerCapture(drag.pointer)
      } catch {
        // указатель уже пропал — за движением всё равно следим по окну
      }
      card.getAnimations().forEach((animation) => animation.cancel())
      card.classList.add('is-dragging')
      this.setState({ choosing: true })
    }

    // пальцем карточка ездит только вбок
    const x = dx
    const y = drag.touch ? 0 : dy
    const elapsed = event.timeStamp - drag.time
    if (elapsed > 0) {
      drag.vx = (x - drag.x) / elapsed
      drag.vy = (y - drag.y) / elapsed
    }
    Object.assign(drag, { x, y, time: event.timeStamp })
    place(card, x, y)

    // сердечко со стороны, куда унесли карточку, увеличивается
    const away = Math.abs(x) > card.offsetWidth * AWAY
    const active = away ? (x > 0 ? 'like' : 'dislike') : null
    if (active !== this.state.active) this.setState({ active })
  }

  release = (event) => {
    if (!this.drag || event.pointerId !== this.drag.pointer) return
    const drag = this.stop()
    const card = this.top.current

    // карточку подержали или потянули — «клик» после этого не должен открыть вещь
    if (drag.moving || drag.held) this.draggedAt = event.timeStamp
    if (!drag.moving || !card) {
      this.setState({ choosing: false, active: null })
      return
    }
    card.classList.remove('is-dragging')

    // задержали карточку перед тем, как отпустить, — броска не было
    if (event.timeStamp - drag.time > 100) Object.assign(drag, { vx: 0, vy: 0 })
    const flung = Math.abs(drag.vx) > FLING && Math.abs(drag.vx) > Math.abs(drag.vy)
    const side = Math.abs(drag.x) > card.offsetWidth * AWAY ? Math.sign(drag.x) : flung ? Math.sign(drag.vx) : 0

    if (side) {
      this.choose(side, drag, tilt(card, drag.x))
    } else {
      this.setState({ choosing: false, active: null })
      this.settle(card, drag)
    }
  }

  cancel = (event) => {
    if (!this.drag || event.pointerId !== this.drag.pointer) return
    const drag = this.stop()
    const card = this.top.current
    this.setState({ choosing: false, active: null })
    if (!drag.moving || !card) return

    card.classList.remove('is-dragging')
    this.settle(card, drag)
  }

  // Верхняя карточка улетает (FlyingCard), следующая поднимается, новая ложится вниз колоды.
  // Сердечки гаснут сразу; выбранное остаётся большим, пока гаснет
  choose(side, { x, y }, rotate) {
    const [top, ...rest] = this.state.cards
    const gone = [...this.state.gone, { ...top, x, y, rotate, side }]

    this.setState({
      cards: this.fill(rest, gone.map((card) => card.item)),
      gone,
      choosing: false,
      active: side > 0 ? 'like' : 'dislike'
    })
  }

  landed = (key) => {
    this.setState((state) => ({
      gone: state.gone.filter((card) => card.key !== key),
      active: this.drag ? state.active : null
    }))
  }

  // Отпустили раньше — карточка пружинисто возвращается на место
  settle(card, { x, y }) {
    card.style.translate = ''
    card.style.rotate = ''
    if (this.reduceMotion) return

    card.animate(
      [
        { translate: `${x}px ${y}px`, rotate: `${tilt(card, x)}deg` },
        { translate: '0px 0px', rotate: '0deg' }
      ],
      { duration: 450, easing: 'cubic-bezier(0.34, 1.4, 0.64, 1)' }
    )
  }

  // после перетаскивания «клик» не открывает вещь
  guard = (event) => {
    if (event.timeStamp - this.draggedAt < 500) {
      event.preventDefault()
      event.stopPropagation()
    }
  }

  // долгое нажатие пальцем открывает меню ссылки — пока карточку держат, оно не нужно
  menu = (event) => {
    if (this.drag) event.preventDefault()
  }

  render() {
    const { cards, gone, choosing, active } = this.state

    return (
      <section className={`iz-calib${choosing ? ' is-choosing' : ''}`}>
        <h1 className="iz-visually-hidden">Калибровка</h1>

        <div className="iz-calib__deck" onClickCapture={this.guard} onContextMenu={this.menu}>
          {cards.slice(0, VISIBLE).map((card, depth) => (
            <article
              key={card.key}
              ref={depth === 0 ? this.top : undefined}
              className="iz-calib-card"
              style={{ '--depth': depth }}
              inert={depth > 0}
              onPointerDown={depth === 0 ? this.press : undefined}
              onDragStart={(event) => event.preventDefault()}
            >
              <CardBody item={card.item} />
            </article>
          ))}

          {gone.map((card) => (
            <FlyingCard key={card.key} card={card} reduceMotion={this.reduceMotion} onDone={this.landed} />
          ))}

          <div className={`iz-zone iz-zone--dislike${active === 'dislike' ? ' is-active' : ''}`} aria-hidden="true">
            <Heart broken />
          </div>
          <div className={`iz-zone iz-zone--like${active === 'like' ? ' is-active' : ''}`} aria-hidden="true">
            <Heart />
          </div>
        </div>

        <p className="iz-calib__hint">Смахни вещь вправо, если нравится, и влево — если нет</p>
      </section>
    )
  }
}

// Карточка улетает за край экрана в ту сторону, куда её смахнули
class FlyingCard extends Component {
  constructor(props) {
    super(props)
    this.ref = createRef()
  }

  componentDidMount() {
    const { card, reduceMotion, onDone } = this.props
    const element = this.ref.current
    if (reduceMotion) {
      onDone(card.key)
      return
    }

    element
      .animate(
        [
          { translate: `${card.x}px ${card.y}px`, rotate: `${card.rotate}deg` },
          {
            translate: `${card.side * (window.innerWidth + element.offsetWidth)}px ${card.y}px`,
            rotate: `${card.side * TILT * 2}deg`
          }
        ],
        { duration: 350, easing: 'cubic-bezier(0.25, 0.6, 0.4, 1)', fill: 'forwards' }
      )
      .finished.then(() => onDone(card.key))
      .catch(() => {})
  }

  render() {
    const { card } = this.props
    return (
      <article
        ref={this.ref}
        className="iz-calib-card is-leaving"
        style={{ '--depth': 0, translate: `${card.x}px ${card.y}px`, rotate: `${card.rotate}deg` }}
        aria-hidden="true"
      >
        <CardBody item={card.item} />
      </article>
    )
  }
}

// Содержимое карточки, как на сайте: фото и название ведут в карточку вещи, ниже — бренд
function CardBody({ item }) {
  return (
    <>
      <a className="iz-calib-card__link" href={paths.item(item.slug)} draggable={false}>
        <Photo src={item.photo_url} alt={item.name} contain className="iz-calib-card__photo" eager />
        <h2 className="iz-calib-card__name">{item.name}</h2>
      </a>
      {/* div, а не p: внутри лого-рамка Photo, а это div */}
      <div className="iz-calib-card__brand">
        <a href={paths.brand(item.brand.slug)} draggable={false}>
          {item.brand.name}
        </a>
        {item.brand.logo_url ? <Photo src={item.brand.logo_url} contain className="iz-calib-card__logo" /> : null}
      </div>
    </>
  )
}

function place(card, x, y) {
  card.style.translate = `${x}px ${y}px`
  card.style.rotate = `${tilt(card, x)}deg`
}

function tilt(card, x) {
  return Math.max(-TILT, Math.min(TILT, (x / card.offsetWidth) * TILT))
}

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}
