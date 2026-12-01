import { createContext } from 'react'
import type { DialogContextProps } from './DialogProvider.types'

const DialogContext = createContext<DialogContextProps>({
  open: false,
  showDialog: () => {},
  hiddenDialog: () => {},
})

export default DialogContext
