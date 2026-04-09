import type { Usuario } from "../types/usuario";

export function obterUsuarioLogado(): Usuario {
    return {
        id: "1",
        nome: "Peter",
        email: "peter@email.com",
        perfil: "colaborador",
        intervaloPadraoMinutos: 60,
        cargaHorariaDiariaMinutos: 480,
    };
}