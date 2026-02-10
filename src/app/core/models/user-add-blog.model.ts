export interface UserAddBlog {
    titulo: string;
    breveDescripcion: string;
    imgBanner: string;
    imgPortada: string;
    descripcionImgPortada: string;
    contenidoBlog: string;
    publicado: boolean;
    userIDResponse: UserIDResponse;
    tags: Tag[];
}

export interface Tag {
    nombre: string;
}

export interface UserIDResponse {
    idUsuario: number;
}