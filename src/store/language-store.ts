import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import i18n from '@/lib/i18n'

export interface LanguageInfo {
  code: string
  name: string
  direction: 'ltr' | 'rtl'
}

export type Direction = 'ltr' | 'rtl'

export interface LanguageStore {
  language: string
  direction: Direction
  isRTL: boolean
  setLanguage: (languageInfo: LanguageInfo) => void
  initializeLanguage: () => void
}

const getDirection = (languageCode: string): Direction => {
  return languageCode === 'ar' || languageCode.startsWith('ar-') ? 'rtl' : 'ltr'
}

export const useLanguageStore = create<LanguageStore>()(
  persist(
    (set, get) => ({
      language: 'en',
      direction: 'ltr',
      isRTL: false,

      setLanguage: (languageInfo: LanguageInfo) => {
        const { code, direction } = languageInfo
        const isRTL = direction === 'rtl'
        set({ language: code, direction, isRTL })

        // Update i18n
        i18n.changeLanguage(code).then(() => {
        }).catch(console.error)
        
        // Update document direction and lang
        document.documentElement.dir = direction
        document.documentElement.lang = code
        
        // Update body class for RTL-specific styles
        document.body.classList.toggle('rtl', isRTL)
        document.body.classList.toggle('ltr', !isRTL)
      },

      initializeLanguage: () => {
        const store = get()
        
        // Get the actual current language from i18n
        const currentLanguage = i18n.language || 'en'
        
        const direction = getDirection(currentLanguage)
        const languageInfo: LanguageInfo = {
          code: currentLanguage,
          name: currentLanguage,
          direction: direction
        }
        
        store.setLanguage(languageInfo)
      },
    }),
    {
      name: 'language-storage',
      partialize: (state) => ({ language: state.language }),
    }
  )
)