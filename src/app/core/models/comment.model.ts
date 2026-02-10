export interface CommentResponse {
    id_comentario: number;
    comentario: string;
    score: number;
    user: CommentUser;
    reply_to: string | null;
    deleted: boolean;
    parent_comentario_id: number | null;
    fecha_creacion: string;
    replies: CommentResponse[];

    // Properties flattened for the frontend
    nombre_completo?: string | null;
    imagen_perfil?: string | null;
    username?: string | null;
    email?: string | null;
    id_usuario?: number | null;
    showReplies?: boolean;
}

export interface CommentUser {
    id_usuario: number;
    email: string;
    imagen_perfil: string;
    username: string;
    full_name: string;
}

export interface CommentPageable {
    content: CommentResponse[];
    total_elements: number;
    total_pages: number;
    size: number;
    number: number;
}
