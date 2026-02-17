export interface BlogCreateRequest {
    titulo: string;
    breveDescripcion: string;
    contenidoBlog: string;
    tags: string[];
    publicado: boolean;
    descripcionImgPortada: string;
    imgBanner?: string | null;
    imgPortada?: string | null;
}
