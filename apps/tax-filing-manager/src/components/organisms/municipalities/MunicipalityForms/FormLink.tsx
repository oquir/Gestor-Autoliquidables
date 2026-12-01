import { ArrowUpRight } from 'reicon-react'
import { taxLabel } from '../../../../lib'
import type { Tax } from '../../../../types'

interface FormLinkProps {
  href: string
  label: string
  tax: Tax
}

/** Un enlace que sale del dashboard (FormMaker o la declaración): siempre en otra pestaña. */
export default function FormLink({ href, label, tax }: FormLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 text-xs font-medium text-brand-fg hover:underline"
    >
      {label}
      <ArrowUpRight className="size-3.5" aria-hidden />
      <span className="sr-only">de {taxLabel[tax]} (se abre en una pestaña nueva)</span>
    </a>
  )
}
