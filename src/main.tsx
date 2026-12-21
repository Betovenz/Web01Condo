import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './listingTypography.css'
import App from './App.tsx'
import { initLanguage } from './i18n/language'

const root = createRoot(document.getElementById('root')!)
const pathname = window.location.pathname.replace(/\/$/, '')

if (pathname === '/typography-preview') {
  void import('./components/TypographyPreview').then(({ TypographyPreview }) => {
    root.render(<StrictMode><TypographyPreview /></StrictMode>)
  })
} else if (pathname === '/transit-designs') {
  void import('./components/TransitDesignPreview').then(({ TransitDesignPreview }) => {
    root.render(<StrictMode><TransitDesignPreview /></StrictMode>)
  })
} else if (pathname === '/category-designs') {
  void import('./components/CategoryDesignPreview').then(({ CategoryDesignPreview }) => {
    root.render(<StrictMode><CategoryDesignPreview /></StrictMode>)
  })
} else if (pathname === '/seller-designs') {
  void import('./components/SellerDesignPreview').then(({ SellerDesignPreview }) => {
    root.render(<StrictMode><SellerDesignPreview /></StrictMode>)
  })
} else if (pathname === '/hero-search-designs') {
  initLanguage()
  void import('./components/HeroSearchPreview').then(({ HeroSearchPreview }) => {
    root.render(<StrictMode><HeroSearchPreview /></StrictMode>)
  })
} else if (pathname === '/mobile-chat-designs') {
  initLanguage()
  void import('./components/MobileChatDesignPreview').then(({ MobileChatDesignPreview }) => {
    root.render(<StrictMode><MobileChatDesignPreview /></StrictMode>)
  })
} else if (pathname === '/mobile-wallet-designs') {
  initLanguage()
  void import('./components/MobileWalletDesignPreview').then(({ MobileWalletDesignPreview }) => {
    root.render(<StrictMode><MobileWalletDesignPreview /></StrictMode>)
  })
} else if (pathname === '/ads-designs') {
  initLanguage()
  void import('./components/AdsDesignPreview').then(({ AdsDesignPreview }) => {
    root.render(<StrictMode><AdsDesignPreview /></StrictMode>)
  })
} else if (pathname === '/my-listings-designs') {
  initLanguage()
  void import('./components/MyListingsDesignPreview').then(({ MyListingsDesignPreview }) => {
    root.render(<StrictMode><MyListingsDesignPreview /></StrictMode>)
  })
} else if (pathname === '/profile-designs') {
  initLanguage()
  void import('./components/ProfileDesignPreview').then(({ ProfileDesignPreview }) => {
    root.render(<StrictMode><ProfileDesignPreview /></StrictMode>)
  })
} else if (pathname === '/mobile-hero-designs') {
  initLanguage()
  void import('./components/MobileHeroSearchPreview').then(({ MobileHeroSearchPreview }) => {
    root.render(<StrictMode><MobileHeroSearchPreview /></StrictMode>)
  })
} else if (pathname === '/mobile-transit-designs') {
  initLanguage()
  void import('./components/MobileTransitDesignPreview').then(({ MobileTransitDesignPreview }) => {
    root.render(<StrictMode><MobileTransitDesignPreview /></StrictMode>)
  })
} else {
  initLanguage()
  root.render(<StrictMode><App /></StrictMode>)
}
