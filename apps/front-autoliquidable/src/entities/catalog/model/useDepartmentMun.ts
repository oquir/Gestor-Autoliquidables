import { useEffect, useMemo, useRef } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import useDataListMunContext from './useDataListMunContext';

//Hook reutilizable para manejar la relación Departamento -> Municipio
// y exponer las listas listas y estados necesarios.

const useDepartamentoMun = ({
    nombreDepartamento = 'departamento',
    nombreMunicipio = 'municipio',
}: {
    nombreDepartamento?: string;
    nombreMunicipio?: string;
} = {}) => {
    const { departments, cities, loading } = useDataListMunContext();
    const { setValue } = useFormContext();

    const deptValue = useWatch({ name: nombreDepartamento });
    const prevDept = useRef<number | undefined>(undefined);

    const cityOptions = useMemo(() => {
        if (!deptValue) return [];

        const idDept = Number(deptValue);

        return cities.filter((c) => c.idDepartamento === idDept);
    }, [deptValue, cities]);

    useEffect(() => {
        const idDept = Number(deptValue);

        // Reinicia el municipio cuando el departamento cambia
        if (prevDept.current && prevDept.current !== idDept) {
            setValue(nombreMunicipio, '');
        }

        prevDept.current = idDept;
    }, [deptValue, nombreMunicipio, setValue]);

    return {
        departments,
        cityOptions,
        loading,
        isMunicipioDisabled: !deptValue || loading,
    };
};

export default useDepartamentoMun;
