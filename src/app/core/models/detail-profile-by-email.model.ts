export interface GetProfileByEmail {
    imagen_perfil:   string;
    email:           string;
    nombre_completo: string;
    username:        string;
    descripcion:     string | null;
    linkedin:        string | null;
    telegram:        string | null;
    youtube:         string | null;
    instagram:       string | null;
    facebook:        string | null;
}
