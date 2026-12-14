import type { RichTextContent, RichTextLeaf, RichTextParagraph } from '../../types/richText'
import {
  BLOCK_TAGS,
  BREAK_TAG,
  DROPPED_TAGS,
  ELEMENT_NODE,
  LINK_TAG,
  MARK_TAGS,
  TEXT_NODE,
} from './richText.constants'
import type { DomLike, MarkState } from './richText.types'
import { applyMarks, marksFromStyle, mergeLeaves, safeHref } from './richText.utils'

// Contenido con formato estructurado, nunca HTML: el consumidor no necesita
// dangerouslySetInnerHTML.

// El serializador es el saneador: lista blanca sobre el DOM; script y compania se tiran enteros.
// Lee estilos en linea (lo que llega de Word).
export function serializeRichText(root: DomLike): RichTextContent {
  const paragraphs: RichTextParagraph[] = []
  let current: RichTextLeaf[] = []

  function closeParagraph(force: boolean): void {
    const merged: RichTextLeaf[] = mergeLeaves(current)
    current = []

    if (merged.length === 0 && !force) return

    paragraphs.push({ type: 'paragraph', children: merged.length > 0 ? merged : [{ text: '' }] })
  }

  function walk(node: DomLike, marks: MarkState): void {
    if (node.nodeType === TEXT_NODE) {
      const text: string = node.textContent ?? ''
      if (text !== '') current.push(applyMarks(text, marks))

      return
    }

    if (node.nodeType !== ELEMENT_NODE) return

    const tag: string = node.nodeName.toUpperCase()

    if (DROPPED_TAGS.includes(tag)) return

    if (tag === BREAK_TAG) {
      closeParagraph(true)
      return
    }

    let next: MarkState = { ...marks, ...marksFromStyle(node.style) }

    const markFromTag: keyof MarkState | undefined = MARK_TAGS[tag]
    if (markFromTag) next = { ...next, [markFromTag]: true }

    if (tag === LINK_TAG) {
      const href: string | undefined = safeHref(node.getAttribute?.('href'))
      next = href ? { ...next, href } : { ...next, href: undefined }
    }

    const isBlock: boolean = BLOCK_TAGS.includes(tag)
    if (isBlock) closeParagraph(false)

    for (let i = 0; i < node.childNodes.length; i += 1) {
      walk(node.childNodes[i], next)
    }

    if (isBlock) closeParagraph(false)
  }

  for (let i = 0; i < root.childNodes.length; i += 1) {
    walk(root.childNodes[i], {})
  }

  closeParagraph(false)

  return paragraphs.length > 0 ? paragraphs : [{ type: 'paragraph', children: [{ text: '' }] }]
}

export function isEmptyRichText(content: RichTextContent | undefined): boolean {
  if (!content || content.length === 0) return true

  return content.every((paragraph) => paragraph.children.every((leaf) => leaf.text.trim() === ''))
}

export function emptyRichText(): RichTextContent {
  return [{ type: 'paragraph', children: [{ text: '' }] }]
}

export function richTextPlainLength(content: RichTextContent | undefined): number {
  if (!content || content.length === 0) return 0

  let total: number = 0
  for (const paragraph of content) {
    for (const leaf of paragraph.children) {
      total += leaf.text.length
    }
  }
  return total
}

export function truncateRichText(content: RichTextContent, max: number): RichTextContent {
  if (max <= 0) return emptyRichText()
  if (richTextPlainLength(content) <= max) return content

  let remaining: number = max
  const result: RichTextParagraph[] = []

  for (const paragraph of content) {
    if (remaining <= 0) break

    const leaves: RichTextLeaf[] = []

    for (const leaf of paragraph.children) {
      if (remaining <= 0) break

      if (leaf.text.length <= remaining) {
        leaves.push(leaf)
        remaining -= leaf.text.length
      } else {
        leaves.push({ ...leaf, text: leaf.text.slice(0, remaining) })
        remaining = 0
      }
    }

    if (leaves.length > 0) {
      result.push({ type: 'paragraph', children: leaves })
    }
  }

  return result.length > 0 ? result : emptyRichText()
}
