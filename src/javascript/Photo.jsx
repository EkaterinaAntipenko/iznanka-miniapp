import React from 'react'

// Фото в рамке (.iz-photo в basics.css): без адреса рамка залита текстурой
export default function Photo({ src, alt = '', className = '', contain = false, eager = false }) {
  const classes = ['iz-photo', contain && 'iz-photo--contain', !src && 'iz-photo--empty', className]
  return (
    <div className={classes.filter(Boolean).join(' ')}>
      {src ? <img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false} /> : null}
    </div>
  )
}
