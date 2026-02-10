export interface AuthResponse {
    access_token: string;
    user_response: UserSession;
}

export interface UserSession {
    id_usuario: number;
    email: string;
    imagen_perfil: string;
    username: string;
    full_name: string;
}
