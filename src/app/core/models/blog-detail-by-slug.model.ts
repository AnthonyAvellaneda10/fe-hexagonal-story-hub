export interface DetailBlogBySlug {
    id_blog:                 number;
    email:                   string;
    nombre_completo:         string;
    imagen_perfil:           string;
    fecha_creacion:          string;
    img_banner:              string;
    titulo:                  string;
    contenido_blog:          string;
    img_portada:             string;
    vistas:                  number;
    likes:                   number;
    likedByUser:             boolean;
    descripcion_img_portada: string;
    tag:                     Tag[];
}

export interface Tag {
    nombre: string;
}