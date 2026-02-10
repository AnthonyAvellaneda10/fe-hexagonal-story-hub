import { Page } from "./page.model";

export interface PublicProfileResponse {
    id_toast: number;
    message: string;
    duration: number;
    type: string;
    status_code: number;
    data: PublicProfileData;
}

export interface PublicProfileData {
    user: PublicProfileUser;
    blogs: Page<PublicProfileBlog>;
}

export interface PublicProfileUser {
    username: string;
    full_name: string;
    imagen_perfil: string;
    descripcion: string;
    linkedin: string | null;
    telegram: string | null;
    instagram: string | null;
    facebook: string | null;
    youtube: string | null;
}

export interface PublicProfileBlog {
    id_blog: number;
    titulo: string;
    breve_descripcion: string;
    img_banner: string;
    img_portada: string;
    descripcion_img_portada: string;
    contenido_blog: string;
    publicado: boolean;
    likes: number;
    vistas: number;
    slug: string;
    author: PublicProfileUser;
    tags: PublicProfileTag[];
    fecha_creacion: string;
    liked: boolean;
}

export interface PublicProfileTag {
    id: number;
    name: string;
}
