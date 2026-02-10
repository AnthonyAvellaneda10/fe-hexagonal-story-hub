export interface UserPerfilResponse {
    id_toast: number;
    message: string;
    duration: number;
    type: string;
    status_code: number;
    data: UserPerfilData;
}

export interface UserPerfilData {
    id_usuario: number;
    email: string;
    imagen_perfil: string;
    username: string;
    full_name: string;
    descripcion: string | null;
    linkedin: string | null;
    telegram: string | null;
    instagram: string | null;
    facebook: string | null;
    youtube: string | null;
}
