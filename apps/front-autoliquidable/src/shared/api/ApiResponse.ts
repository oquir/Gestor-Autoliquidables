export type ApiResponseSingle<T> = {
    success: boolean;
    result: T | null;
    message: string;
};

export type ApiResponse<T> = {
    success: boolean;
    result: T[] | null;
    message: string;
};
