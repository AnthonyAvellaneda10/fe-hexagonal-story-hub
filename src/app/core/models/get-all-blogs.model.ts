export interface GetAllBlogs {
    titulo:         string;
    img_banner:     string;
    fecha_creacion: string;
    slug:           string;
    user:           User;
}

export interface User {
    nombre_completo: string;
    username:        string;
    imagen_perfil:   string;
}