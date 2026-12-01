import type { PreviewState, RuntimeModel, RuntimeValues } from '@shared/types';

export function emptyGroupItem(model: RuntimeModel, groupId: string): RuntimeValues {
    const item: RuntimeValues = {};

    for (const field of model.groupFields.get(groupId) ?? []) item[field.name] = undefined;

    return item;
}

// El estado nace antes que el modelo (que llega por endpoint) y hay que acomodarlo sin perder lo ya escrito.
export function reconcileState(model: RuntimeModel, state: PreviewState): PreviewState {
    const groups: Record<string, RuntimeValues[]> = {};
    let changed = false;

    for (const [groupId] of model.groupFields) {
        const min: number = Math.max(1, model.groupsById.get(groupId)?.min ?? 1);
        const current: RuntimeValues[] = state.groups[groupId] ?? [];
        const filled: RuntimeValues[] = [...current];

        while (filled.length < min) filled.push(emptyGroupItem(model, groupId));

        if (filled.length !== current.length) changed = true;
        groups[groupId] = filled;
    }

    if (Object.keys(groups).length !== Object.keys(state.groups).length) changed = true;

    // Mismo objeto si nada cambio, o el efecto se dispara otra vez y entra en bucle.
    return changed ? { ...state, groups } : state;
}

// El primer paso con error, para llevar al contribuyente a la pantalla del problema.
export function firstStepWithError(
    keysByStep: string[][],
    errors: Record<string, string>
): number | null {
    for (let index = 0; index < keysByStep.length; index += 1) {
        if (keysByStep[index].some((key) => errors[key] !== undefined)) return index;
    }

    return null;
}
