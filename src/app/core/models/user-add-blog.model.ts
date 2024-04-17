export interface UserAddBlog {
    titulo:                  string;
    breve_descripcion:       string;
    img_banner:              string;
    img_portada:             string;
    descripcion_img_portada: string;
    contenido_blog:          string;
    publicado:               boolean;
    userIDResponse:          UserIDResponse;
}

export interface UserIDResponse {
    id_usuario: number;
}