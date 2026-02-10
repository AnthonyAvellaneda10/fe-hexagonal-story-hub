export interface DetailBlogBySlug {
    id_blog: number;
    fecha_creacion: string;
    img_banner: string;
    titulo: string;
    contenido_blog: string;
    img_portada: string;
    vistas: number;
    likes: number;
    liked: boolean;
    descripcion_img_portada: string;
    author: Author;
    tags: Tag[];
}

export interface Tag {
    id: number;
    name: string;
}

export interface Author {
    id_usuario: number;
    email: string;
    imagen_perfil: string;
    username: string;
    full_name: string;
}