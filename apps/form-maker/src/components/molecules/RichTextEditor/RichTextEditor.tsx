/* eslint-disable react-hooks/refs -- falso positivo: el hook devuelve refs junto a valores comunes */
import { useRichTextEditor } from '../../../hooks'
import {
  EDITOR_CLASSES,
  ERROR_CLASSES,
  FORMAT_BUTTONS,
  HINT_CLASSES,
  LINK_INPUT_CLASSES,
  TOOL_BUTTON_CLASSES,
  TOOLBAR_CLASSES,
} from './RichTextEditor.constants'
import type { RichTextEditorProps } from './RichTextEditor.types'
import { Tooltip } from '../../atoms'

export function RichTextEditor({ value, onChange }: RichTextEditorProps) {
  const editor = useRichTextEditor({ value, onChange })

  return (
    <div className="flex flex-col gap-1.5">
      <div className={TOOLBAR_CLASSES}>
        {FORMAT_BUTTONS.map((button) => (
          <Tooltip key={button.command} content={button.title}>
            <button
              type="button"
              onClick={() => editor.runCommand(button.command)}
              className={TOOL_BUTTON_CLASSES}
            >
              {button.label}
            </button>
          </Tooltip>
        ))}
        <Tooltip content="Insertar enlace">
          <button type="button" onClick={editor.openLinkInput} className={TOOL_BUTTON_CLASSES}>
            Enlace
          </button>
        </Tooltip>
        <Tooltip content="Quitar enlace">
          <button type="button" onClick={editor.removeLink} className={TOOL_BUTTON_CLASSES}>
            Quitar
          </button>
        </Tooltip>
      </div>

      {editor.linkOpen && (
        <div className="flex items-center gap-1">
          <input
            autoFocus
            value={editor.linkValue}
            placeholder="https://…"
            onChange={(event) => editor.setLinkValue(event.target.value)}
            onKeyDown={(event) => event.key === 'Enter' && editor.applyLink()}
            className={LINK_INPUT_CLASSES}
          />
          <button type="button" onClick={editor.applyLink} className={TOOL_BUTTON_CLASSES}>
            Aplicar
          </button>
          <button type="button" onClick={editor.cancelLink} className={TOOL_BUTTON_CLASSES}>
            Cancelar
          </button>
        </div>
      )}

      <div
        ref={editor.editorRef}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        tabIndex={0}
        aria-multiline="true"
        aria-label="Contenido con formato"
        onInput={editor.emit}
        onBlur={editor.emit}
        onPaste={editor.pastePlainText}
        onKeyDown={editor.handleKeyDown}
        className={EDITOR_CLASSES}
      />

      {editor.error ? (
        <span className={ERROR_CLASSES}>{editor.error}</span>
      ) : (
        <span className={HINT_CLASSES}>
          El texto pegado entra sin formato; la negrita, la cursiva, el subrayado y los enlaces se
          ponen con los botones.
        </span>
      )}
    </div>
  )
}
