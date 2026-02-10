export interface GetAllBlogs {
    idBlog: number;
    titulo: string;
    breveDescripcion: string;
    img_banner: string;
    img_portada: string;
    descripcion_img_portada: string;
    contenido_blog: string;
    publicado: boolean;
    likes: number;
    vistas: number;
    slug: string;
    author: Author;
    tags: Tag[];
    fecha_creacion: string;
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
