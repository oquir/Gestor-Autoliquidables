import type { Location } from 'react-router-dom';

const isInvalidAccess = (searchParams: URLSearchParams, location: Location): boolean => {
    const cParam = searchParams.get('c')?.trim() ?? '';
    const hasParam = location.search.includes('?c=');

    return !hasParam || !cParam;
};

export default isInvalidAccess;
