import AsyncStorage from '@react-native-async-storage/async-storage'
import { palettes } from '@nuti/design-system'
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useColorScheme } from 'react-native'

const ThemeContext = createContext(null)
const KEY = 'nuti:theme'

export function ThemeProvider({ children }) {
  const system = useColorScheme()
  const [preference, setPreference] = useState('system')
  useEffect(() => { AsyncStorage.getItem(KEY).then((saved) => saved && setPreference(saved)) }, [])

  const dark = preference === 'dark' || (preference === 'system' && system === 'dark')
  const value = useMemo(() => ({
    dark, preference, colors: palettes[dark ? 'dark' : 'light'],
    changeTheme: (next) => { setPreference(next); AsyncStorage.setItem(KEY, next) },
  }), [dark, preference])
  return <ThemeContext value={value}>{children}</ThemeContext>
}

export const useTheme = () => useContext(ThemeContext)
