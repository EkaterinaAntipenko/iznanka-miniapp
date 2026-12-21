import React from 'react'

import plate from '../images/logo-plate.svg'
import quoteLeft from '../images/logo-quote-left.svg'
import quoteRight from '../images/logo-quote-right.svg'
import texture from '../images/texture.webp'

// Логотип собран так же, как на сайте: плашка, две кавычки и текстура по маске
export default function Logo() {
  return (
    <span className="iz-logo" aria-hidden="true">
      <img src={plate} alt="" className="iz-logo__plate" />
      <img src={quoteLeft} alt="" className="iz-logo__quote iz-logo__quote--left" />
      <img src={quoteRight} alt="" className="iz-logo__quote iz-logo__quote--right" />
      <span className="iz-logo__texture">
        <img src={texture} alt="" />
      </span>
    </span>
  )
}
