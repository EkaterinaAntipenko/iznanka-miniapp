import React, { useEffect, useState } from 'react'

import Shell from './Shell.jsx'
import HomeScreen from './HomeScreen.jsx'
import ArticlesScreen from './ArticlesScreen.jsx'
import ArticleScreen from './ArticleScreen.jsx'
import BrandsScreen from './BrandsScreen.jsx'
import BrandScreen from './BrandScreen.jsx'
import CalibrationScreen from './CalibrationScreen.jsx'
import ItemScreen from './ItemScreen.jsx'
import { readRoute, rememberPrevious } from './router'

function screenFor({ section, slug }) {
  if (section === 'articles') return slug ? <ArticleScreen key={slug} slug={slug} /> : <ArticlesScreen />
  if (section === 'brands') return slug ? <BrandScreen key={slug} slug={slug} /> : <BrandsScreen />
  if (section === 'calibration') return <CalibrationScreen />
  if (section === 'items' && slug) return <ItemScreen key={slug} slug={slug} />
  return <HomeScreen />
}

export default function App() {
  const [route, setRoute] = useState(readRoute)

  useEffect(() => {
    const onHashChange = (event) => {
      rememberPrevious(event)
      setRoute(readRoute())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  // в калибровке колода занимает весь экран — подвал там не нужен
  return (
    <Shell section={route.section} footer={route.section !== 'calibration'}>
      {screenFor(route)}
    </Shell>
  )
}
