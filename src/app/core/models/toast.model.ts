export interface Toast {
    idToast: number;
    message: string;
    duration: number;
    type: string;
    statusCode: number;
    user_response: UserResponse | null;
}

export interface UserResponse {
    idUsuario: number | null;
    email: string | null;
    imagenPerfil: string | null;
    username: string | null;
}