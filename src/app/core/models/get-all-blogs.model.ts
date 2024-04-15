export interface GetAllBlogs {
    user:           User;
    imagen_perfil:  string;
    titulo:         string;
    img_banner:     null;
    fecha_creacion: string;
}

export interface User {
    nombre_completo: string;
    username:        string;
}