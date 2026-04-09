export type PerfilUsuario = "admin" | "colaborador";

export type Usuario = {
    id: string;
    nome: string;
    email: string;
    perfil: PerfilUsuario;
    intervaloPadraoMinutos: number;
    cargaHorariaDiariaMinutos: number;
};