import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Theme = 'light' | 'dark' | 'system'

export interface ThemeStore {
  theme: Theme
  actualTheme: 'light' | 'dark'
  setTheme: (theme: Theme) => void
  toggleTheme: () => void
  initializeTheme: () => void
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set, get) => ({
      theme: 'system',
      actualTheme: 'light',

      setTheme: (theme: Theme) => {
        set({ theme })
        
        const root = document.documentElement
        const isDark = theme === 'dark' || 
          (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
        
        if (isDark) {
          root.classList.add('dark')
          set({ actualTheme: 'dark' })
        } else {
          root.classList.remove('dark')
          set({ actualTheme: 'light' })
        }
      },
      toggleTheme: () => {
        const { actualTheme, setTheme } = get()
        // if currently dark -> switch to light, else dark
        setTheme(actualTheme === 'dark' ? 'light' : 'dark')
      },
      initializeTheme: () => {
        const { theme, setTheme } = get()
        setTheme(theme)
        
        // Listen for system theme changes
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
        const handleChange = () => {
          if (theme === 'system') {
            setTheme('system')
          }
        }
        
        mediaQuery.addEventListener('change', handleChange)
        return () => mediaQuery.removeEventListener('change', handleChange)
      },
    }),
    {
      name: 'theme-storage',
      partialize: (state) => ({ theme: state.theme }),
    }
  )
)