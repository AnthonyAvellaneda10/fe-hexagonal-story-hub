export interface GetAllBlogs {
    titulo:            string;
    breve_descripcion: string;
    img_banner:        string;
    fecha_creacion:    string;
    slug:              string;
    user:              User;
    tags:              Tag[];
}

export interface Tag {
    nombre: string;
}

export interface User {
    nombre_completo: string;
    username:        string;
    imagen_perfil:   string;
}