export interface Toast {
    id_toast:     number;
    message:      string;
    duration:     number;
    type:         string;
    status_code:  number;
    userResponse: UserResponse | null;
}

export interface UserResponse {
    id_usuario:    number | null;
    email:         string | null;
    imagen_perfil: string | null;
    username:      string | null;
}