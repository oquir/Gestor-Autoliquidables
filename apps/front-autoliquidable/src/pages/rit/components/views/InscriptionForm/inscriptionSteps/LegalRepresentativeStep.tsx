import { Accountant } from '@features/accountant';
import { LegalRepresentative, useLegalRepresentative } from '@features/legal-representative';
import { TabButton } from '@shared/ui/navigation';
import { useDataListMunContext } from '@entities/catalog';
import { useThemeContext } from '@shared/providers/theme';
import { useEntityContext } from '@entities/municipality';

const LegalRepresentativeStep = () => {
    const { colors } = useThemeContext();
    const { documents, loading } = useDataListMunContext();
    const { data } = useEntityContext();

    const {
        tabs,
        active,
        setActive,
        rlHasErr,
        accHasErr,
        rlBtnRef,
        accBtnRef,
        isAccEnabled,
        isAccOptional,
        isYes,
        isNo,
    } = useLegalRepresentative(data?.repLegalConfig);

    if (tabs.length === 0) {
        return (
            <p className="text-sm text-slate-600">No hay secciones configuradas para este paso.</p>
        );
    }

    // IDs para ARIA
    const rlTabId = 'tab-rl';
    const rlPanelId = 'panel-rl';
    const accTabId = 'tab-acc';
    const accPanelId = 'panel-acc';

    return (
        <section className="space-y-4">
            {/* Tabs header */}
            <div
                role="tablist"
                aria-label="Secciones del paso 5"
                className="flex justify-evenly gap-2"
            >
                {tabs.map((t) => {
                    const isActive = active === t.key;
                    const hasError = t.key === 'rl' ? rlHasErr : accHasErr;
                    const id = t.key === 'rl' ? rlTabId : accTabId;
                    const controls = t.key === 'rl' ? rlPanelId : accPanelId;

                    return (
                        <TabButton
                            key={t.key}
                            ref={t.key === 'rl' ? rlBtnRef : accBtnRef}
                            id={id}
                            label={t.label}
                            isActive={isActive}
                            hasError={hasError}
                            controls={controls}
                            onClick={() => setActive(t.key)}
                            bgColor={colors.base}
                        />
                    );
                })}
            </div>

            {/* Tab panels */}
            <div
                id={rlPanelId}
                role="tabpanel"
                aria-labelledby={rlTabId}
                style={{ display: active === 'rl' ? 'block' : 'none' }}
            >
                {data?.repLegalConfig?.showLegalRep !== false && (
                    <LegalRepresentative
                        panelId={rlPanelId}
                        tabId={rlTabId}
                        documents={documents}
                        loading={loading}
                        isModificate={false}
                    />
                )}
            </div>

            {isAccEnabled && (
                <div
                    id={accPanelId}
                    role="tabpanel"
                    aria-labelledby={accTabId}
                    style={{ display: active === 'acc' ? 'block' : 'none' }}
                >
                    <Accountant
                        panelId={accPanelId}
                        tabId={accTabId}
                        documents={documents}
                        loading={loading}
                        isOptional={isAccOptional}
                        hasAccountant={isYes}
                        isDisabled={isNo}
                        isModificate={false}
                    />
                </div>
            )}
        </section>
    );
};

export default LegalRepresentativeStep;
