export interface ResponseWrapper<T> {
    idToast: number;
    message: string;
    duration: number;
    type: string;
    statusCode: number;
    data: T;
}
