import { createContext } from 'react';
import type { ThemeContextProps } from './types';

const ThemeContext = createContext<ThemeContextProps>({} as ThemeContextProps);

export default ThemeContext;
