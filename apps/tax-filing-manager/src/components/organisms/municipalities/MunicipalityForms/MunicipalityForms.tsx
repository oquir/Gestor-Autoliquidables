import { useState } from 'react'
import { taxLabel, goLiveText, can, useSession, TAXES } from '../../../../lib'
import {
  TIENE_CONSUMIDOR,
  claveFormulario,
  declarationUrl,
  formBuilderUrl,
  usePublishedForms,
} from '../../../../lib/puente'
import type { Tax } from '../../../../types'
import { Card, Switch } from '../../../atoms'
import { CardHeader, DisabledBadge, InfoTip, Tooltip } from '../../../molecules'
import GoLiveModal from '../GoLiveModal'
import FormLink from './FormLink'
import PublicationStatus from './PublicationStatus'
import { COLUMN_INFO, GROUPS } from './MunicipalityForms.constants'
import type { MunicipalityModulesProps, FormOption } from './MunicipalityForms.types'

/**
 * Matriz de los formularios del municipio: cuáles gestiona y, para cada uno, su revisión y lo que recibe en la ventanilla.
 * La primera vez que se activa un formulario se pide su fecha de salida a producción.
 * De cada formulario que gestiona se abre FormMaker, en otra pestaña, para editarlo, y se ve cuándo se publicó la última versión.
 * El ICA además abre la declaración del contribuyente, que carga ese formulario publicado.
 */
export default function MunicipalityForms({
  daneCode,
  switches: sw,
  pausas,
  change,
}: MunicipalityModulesProps) {
  const { user } = useSession()
  const canOpenBuilder = can(user?.role, 'openFormBuilder')
  /** Lo que FormMaker ha publicado para este municipio; `null` mientras carga. */
  const published = usePublishedForms()
  /** El impuesto que se activa por primera vez, mientras se pide su fecha. */
  const [requesting, setRequesting] = useState<Tax | null>(null)

  // Sin el RIT en el aplicativo no hay contra qué validar.
  const checked = (key: FormOption, i: Tax) =>
    key === 'validateAgainstRit' ? sw.rit && sw.validateAgainstRit[i] : sw[key][i]
  const needsRit = (key: FormOption) => key === 'validateAgainstRit' && !sw.rit

  return (
    <Card>
      <CardHeader
        title="Formularios"
        description="Qué formularios gestiona el municipio y, para cada uno, cómo se revisa y qué recibe en la ventanilla."
      />
      <div className="overflow-x-auto">
        <table className="w-full min-w-[36rem] text-sm">
          <thead className="text-xs text-fg-muted">
            <tr className="uppercase tracking-wide">
              <th rowSpan={2} scope="col" className="px-5 py-2 text-left align-bottom font-medium">
                Formulario
              </th>
              <th
                rowSpan={2}
                scope="col"
                className="px-3 py-2 text-center align-bottom font-medium"
              >
                <span className="inline-flex items-center gap-1">
                  Gestiona
                  <InfoTip label="Gestiona" content={COLUMN_INFO.manages} placement="bottom" />
                </span>
              </th>
              {GROUPS.map((g) => (
                <th
                  key={g.title}
                  colSpan={g.options.length}
                  scope="colgroup"
                  className="border-l border-border px-3 pt-2 text-center font-medium"
                >
                  {g.title}
                </th>
              ))}
            </tr>
            <tr className="border-b border-border">
              {GROUPS.map((g) =>
                g.options.map((o, j) => (
                  <th
                    key={o.key}
                    scope="col"
                    className={`px-3 pt-1 pb-2 text-center font-normal ${j === 0 ? 'border-l border-border' : ''}`}
                  >
                    <span className="inline-flex items-center gap-1">
                      {o.text}
                      <InfoTip label={o.text} content={COLUMN_INFO[o.key]} placement="bottom" />
                    </span>
                  </th>
                )),
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {TAXES.map((i) => {
              const manages = sw.taxes[i]
              const pausa = manages ? pausas[i] : undefined
              return (
                <tr key={i} className={manages ? '' : 'bg-surface-sunken/70'}>
                  <th scope="row" className="px-5 py-3 text-left align-top font-medium">
                    <span className={manages ? 'text-fg-strong' : 'text-fg-muted'}>
                      {taxLabel[i]}
                    </span>
                    {pausa && (
                      <span className="ml-2 align-middle">
                        <DisabledBadge disabled={pausa} />
                      </span>
                    )}
                    <span className="mt-0.5 block text-xs font-normal text-fg-muted">
                      {goLiveText(sw.inProductionSince[i])}
                    </span>
                    {manages && (
                      <PublicationStatus
                        publication={published?.get(claveFormulario(daneCode, i))}
                        loading={published === null}
                      />
                    )}
                    {manages && (
                      <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1">
                        {canOpenBuilder && (
                          <FormLink
                            href={formBuilderUrl(daneCode, i)}
                            label="Editar formulario"
                            tax={i}
                          />
                        )}
                        {TIENE_CONSUMIDOR[i] && (
                          <FormLink
                            href={declarationUrl(daneCode)}
                            label="Abrir declaración"
                            tax={i}
                          />
                        )}
                      </div>
                    )}
                  </th>
                  <td className="px-3 py-3 text-center align-top">
                    <Switch
                      checked={manages}
                      aria-label={`Gestiona ${taxLabel[i]}`}
                      onChange={() =>
                        !manages && !sw.inProductionSince[i]
                          ? setRequesting(i)
                          : change({ taxes: { ...sw.taxes, [i]: !manages } })
                      }
                    />
                  </td>
                  {GROUPS.map((g) =>
                    g.options.map((o, j) => (
                      <td
                        key={o.key}
                        className={`px-3 py-3 text-center align-top ${j === 0 ? 'border-l border-border-subtle' : ''}`}
                      >
                        {manages ? (
                          needsRit(o.key) ? (
                            // Un control deshabilitado no recibe eventos: el globo va en un span que sí se enfoca.
                            <Tooltip content="Requiere el RIT en el aplicativo">
                              <span tabIndex={0} className="inline-flex">
                                <Switch
                                  checked={false}
                                  disabled
                                  aria-label={`${o.text} en ${taxLabel[i]}`}
                                  onChange={() => undefined}
                                />
                              </span>
                            </Tooltip>
                          ) : (
                            <Switch
                              checked={checked(o.key, i)}
                              aria-label={`${o.text} en ${taxLabel[i]}`}
                              onChange={() =>
                                change({ [o.key]: { ...sw[o.key], [i]: !sw[o.key][i] } })
                              }
                            />
                          )
                        ) : (
                          <span className="text-fg-subtle">
                            <span aria-hidden>—</span>
                            <span className="sr-only">
                              No aplica: el municipio no gestiona este formulario
                            </span>
                          </span>
                        )}
                      </td>
                    )),
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {requesting && (
        <GoLiveModal
          form={requesting}
          onConfirm={(date) => {
            change({
              taxes: { ...sw.taxes, [requesting]: true },
              inProductionSince: { ...sw.inProductionSince, [requesting]: date },
            })
            setRequesting(null)
          }}
          close={() => setRequesting(null)}
        />
      )}
    </Card>
  )
}
