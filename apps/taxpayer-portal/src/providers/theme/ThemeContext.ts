import { createContext } from 'react'
import type { ThemeContextProps } from './ThemeProvider.types'

const ThemeContext = createContext<ThemeContextProps>({} as ThemeContextProps)

export default ThemeContext
