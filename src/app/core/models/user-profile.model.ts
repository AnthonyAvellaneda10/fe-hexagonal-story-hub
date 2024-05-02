export interface UserProfile {
    nombre_completo: string;
    username:        string;
    email:           string;
    imagen_perfil:   string;
    fecha_creacion:  string;
    linkedin:        string;
    facebook:        string;
    youtube:       string;
    telegram:       string;
    instagram:       string;
    blog:            Blog[];
}

export interface Blog {
    titulo:            string;
    breve_descripcion: string;
    img_banner:        string;
    fecha_creacion:    string;
    slug:              string;
    user:              User;
}

export interface User {
    nombre_completo: string;
    imagen_perfil:   string;
}