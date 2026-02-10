export interface Page<T> {
    content: T[];
    total_elements: number;
    total_pages: number;
    size: number;
    number: number;
}