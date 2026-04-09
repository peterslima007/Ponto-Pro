import { useEffect, useMemo, useState } from "react";
import { obterUsuarioLogado } from "../services/authService";

type TipoRegistro =
    | "entrada"
    | "saida_intervalo"
    | "volta_intervalo"
    | "saida_final";

type Registro = {
    tipo: TipoRegistro;
    horario: string;
};

const STORAGE_KEY = "ponto_pro_registros_hoje";

function horarioParaMinutos(horario: string): number {
    const [hora, minuto] = horario.split(":").map(Number);
    return hora * 60 + minuto;
}

function minutosParaHorario(minutosTotais: number): string {
    const horas = Math.floor(minutosTotais / 60) % 24;
    const minutos = minutosTotais % 60;

    return `${String(horas).padStart(2, "0")}:${String(minutos).padStart(2, "0")}`;
}

function diferencaEmMinutos(inicio: string, fim: string): number {
    return horarioParaMinutos(fim) - horarioParaMinutos(inicio);
}

function formatarMinutos(minutos: number): string {
    const horas = Math.floor(minutos / 60);
    const mins = minutos % 60;

    if (horas <= 0) return `${mins} min`;
    return `${horas}h ${String(mins).padStart(2, "0")}min`;
}

export default function RegistroPage() {
    const usuario = obterUsuarioLogado();

    const [registros, setRegistros] = useState<Registro[]>(() => {
        const dados = localStorage.getItem(STORAGE_KEY);
        return dados ? JSON.parse(dados) : [];
    });

    const [agora, setAgora] = useState(Date.now());

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(registros));
    }, [registros]);

    useEffect(() => {
        const timer = window.setInterval(() => {
            setAgora(Date.now());
        }, 1000);

        return () => window.clearInterval(timer);
    }, []);

    function obterProximoTipo(): TipoRegistro {
        const quantidade = registros.length;

        if (quantidade === 0) return "entrada";
        if (quantidade === 1) return "saida_intervalo";
        if (quantidade === 2) return "volta_intervalo";
        return "saida_final";
    }

    function baterPonto() {
        if (registros.length >= 4) return;

        const horario = new Date().toLocaleTimeString("pt-BR", {
            hour: "2-digit",
            minute: "2-digit",
        });

        const novoRegistro: Registro = {
            tipo: obterProximoTipo(),
            horario,
        };

        setRegistros((prev) => [...prev, novoRegistro]);
    }

    function limparRegistros() {
        setRegistros([]);
        localStorage.removeItem(STORAGE_KEY);
    }

    function traduzirTipo(tipo: TipoRegistro) {
        switch (tipo) {
            case "entrada":
                return "Entrada";
            case "saida_intervalo":
                return "Saída para intervalo";
            case "volta_intervalo":
                return "Volta do intervalo";
            case "saida_final":
                return "Saída final";
        }
    }

    function obterStatusAtual() {
        const quantidade = registros.length;

        if (quantidade === 0) return "Pronto para registrar a entrada.";
        if (quantidade === 1) return "Pronto para registrar a saída para intervalo.";
        if (quantidade === 2) return "Você está em intervalo.";
        if (quantidade === 3) return "Pronto para registrar a saída final.";
        return "Todos os registros do dia já foram concluídos.";
    }

    const entrada = registros.find((r) => r.tipo === "entrada");
    const saidaIntervalo = registros.find((r) => r.tipo === "saida_intervalo");
    const voltaIntervalo = registros.find((r) => r.tipo === "volta_intervalo");
    const saidaFinal = registros.find((r) => r.tipo === "saida_final");

    const retornoPrevisto = useMemo(() => {
        if (!saidaIntervalo) return null;

        const minutosSaida = horarioParaMinutos(saidaIntervalo.horario);
        return minutosParaHorario(minutosSaida + usuario.intervaloPadraoMinutos);
    }, [saidaIntervalo, usuario.intervaloPadraoMinutos]);

    const intervaloReal = useMemo(() => {
        if (!saidaIntervalo || !voltaIntervalo) return null;

        const minutos = diferencaEmMinutos(
            saidaIntervalo.horario,
            voltaIntervalo.horario
        );

        return minutos >= 0 ? minutos : null;
    }, [saidaIntervalo, voltaIntervalo]);

    const tempoTrabalhado = useMemo(() => {
        if (!entrada) return 0;

        if (entrada && saidaIntervalo && voltaIntervalo && saidaFinal) {
            const periodo1 = diferencaEmMinutos(entrada.horario, saidaIntervalo.horario);
            const periodo2 = diferencaEmMinutos(voltaIntervalo.horario, saidaFinal.horario);
            return Math.max(periodo1, 0) + Math.max(periodo2, 0);
        }

        if (entrada && saidaIntervalo && voltaIntervalo && !saidaFinal) {
            const agoraHorario = new Date().toLocaleTimeString("pt-BR", {
                hour: "2-digit",
                minute: "2-digit",
            });

            const periodo1 = diferencaEmMinutos(entrada.horario, saidaIntervalo.horario);
            const periodo2 = diferencaEmMinutos(voltaIntervalo.horario, agoraHorario);
            return Math.max(periodo1, 0) + Math.max(periodo2, 0);
        }

        if (entrada && !saidaIntervalo) {
            const agoraHorario = new Date().toLocaleTimeString("pt-BR", {
                hour: "2-digit",
                minute: "2-digit",
            });

            return Math.max(diferencaEmMinutos(entrada.horario, agoraHorario), 0);
        }

        if (entrada && saidaIntervalo && !voltaIntervalo) {
            return Math.max(diferencaEmMinutos(entrada.horario, saidaIntervalo.horario), 0);
        }

        return 0;
    }, [entrada, saidaIntervalo, voltaIntervalo, saidaFinal, agora]);

    const contadorIntervalo = useMemo(() => {
        if (!saidaIntervalo || voltaIntervalo) return null;

        const retornoEmMinutos =
            horarioParaMinutos(saidaIntervalo.horario) + usuario.intervaloPadraoMinutos;

        const agoraObj = new Date();
        const agoraMinutos = agoraObj.getHours() * 60 + agoraObj.getMinutes();
        const diferencaMinutos = retornoEmMinutos - agoraMinutos;
        const segundos = 59 - agoraObj.getSeconds();

        if (diferencaMinutos < 0) {
            return "Intervalo excedido";
        }

        return `Faltam ${String(Math.max(diferencaMinutos, 0)).padStart(2, "0")}:${String(
            segundos
        ).padStart(2, "0")} para voltar`;
    }, [saidaIntervalo, voltaIntervalo, agora, usuario.intervaloPadraoMinutos]);

    const saidaPrevista = useMemo(() => {
        if (!entrada) return null;

        const minutosEntrada = horarioParaMinutos(entrada.horario);
        const minutosSaidaPrevista =
            minutosEntrada +
            usuario.cargaHorariaDiariaMinutos +
            usuario.intervaloPadraoMinutos;

        return minutosParaHorario(minutosSaidaPrevista);
    }, [entrada, usuario.cargaHorariaDiariaMinutos, usuario.intervaloPadraoMinutos]);

    const saldoMinutos = useMemo(() => {
        return tempoTrabalhado - usuario.cargaHorariaDiariaMinutos;
    }, [tempoTrabalhado, usuario.cargaHorariaDiariaMinutos]);

    const bloqueado = registros.length >= 4;

    return (
        <div className="space-y-6">
            <div className="rounded-3xl bg-white p-6 shadow-xl">
                <h1 className="text-3xl font-bold text-slate-900">Registrar ponto</h1>

                <p className="mt-2 text-slate-600">
                    Registre sua jornada e acompanhe os cálculos automaticamente.
                </p>

                <div className="mt-4 rounded-2xl bg-slate-100 p-4">
                    <p className="text-sm font-semibold text-slate-700">Usuário</p>
                    <p className="mt-1 text-slate-600">
                        {usuario.nome} • Intervalo padrão: {usuario.intervaloPadraoMinutos} min • Jornada: {formatarMinutos(usuario.cargaHorariaDiariaMinutos)}
                    </p>
                </div>

                <div className="mt-4 rounded-2xl bg-slate-100 p-4">
                    <p className="text-sm font-semibold text-slate-700">Status atual</p>
                    <p className="mt-1 text-slate-600">{obterStatusAtual()}</p>
                </div>

                <div className="mt-6 flex flex-col gap-3 md:flex-row">
                    <button
                        type="button"
                        onClick={baterPonto}
                        disabled={bloqueado}
                        className={`w-full rounded-2xl py-4 text-lg font-bold text-white shadow-lg ${bloqueado ? "cursor-not-allowed bg-slate-400" : "bg-blue-600 hover:opacity-95"
                            }`}
                    >
                        {bloqueado ? "Jornada concluída" : "Bater ponto"}
                    </button>

                    <button
                        type="button"
                        onClick={limparRegistros}
                        className="w-full rounded-2xl bg-rose-500 py-4 text-lg font-bold text-white shadow-lg hover:opacity-95 md:max-w-xs"
                    >
                        Limpar dia
                    </button>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
                <div className="rounded-3xl bg-white p-5 shadow-xl">
                    <p className="text-sm text-slate-500">Entrada</p>
                    <p className="text-2xl font-bold">{entrada?.horario || "--:--"}</p>
                </div>

                <div className="rounded-3xl bg-white p-5 shadow-xl">
                    <p className="text-sm text-slate-500">Retorno previsto</p>
                    <p className="text-2xl font-bold">{retornoPrevisto || "--:--"}</p>
                </div>

                <div className="rounded-3xl bg-white p-5 shadow-xl">
                    <p className="text-sm text-slate-500">Saída prevista</p>
                    <p className="text-2xl font-bold">{saidaPrevista || "--:--"}</p>
                </div>

                <div className="rounded-3xl bg-white p-5 shadow-xl">
                    <p className="text-sm text-slate-500">Intervalo real</p>
                    <p className="text-2xl font-bold">
                        {intervaloReal !== null ? formatarMinutos(intervaloReal) : "--"}
                    </p>
                </div>

                <div className="rounded-3xl bg-white p-5 shadow-xl">
                    <p className="text-sm text-slate-500">Trabalhado hoje</p>
                    <p className="text-2xl font-bold">{formatarMinutos(tempoTrabalhado)}</p>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-3xl bg-white p-5 shadow-xl">
                    <p className="text-sm text-slate-500">Saldo do dia</p>
                    <p className={`text-2xl font-bold ${saldoMinutos >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                        {saldoMinutos >= 0 ? "+" : "-"}{formatarMinutos(Math.abs(saldoMinutos))}
                    </p>
                </div>

                {contadorIntervalo && (
                    <div className="rounded-3xl bg-blue-50 p-5 shadow-xl">
                        <p className="text-sm font-semibold text-blue-700">
                            Calculadora do intervalo
                        </p>
                        <p className="mt-2 text-xl font-bold text-blue-900">{contadorIntervalo}</p>
                        <p className="mt-2 text-sm text-blue-700">
                            Volta prevista: {retornoPrevisto}
                        </p>
                    </div>
                )}
            </div>

            <div className="rounded-3xl bg-white p-6 shadow-xl">
                <h2 className="mb-4 text-xl font-bold">Registros de hoje</h2>

                {registros.length === 0 ? (
                    <p className="text-slate-500">Nenhum registro ainda.</p>
                ) : (
                    <ul className="space-y-3">
                        {registros.map((registro, index) => (
                            <li key={index} className="rounded-xl bg-slate-100 p-4">
                                <p className="font-semibold">{traduzirTipo(registro.tipo)}</p>
                                <p className="text-sm text-slate-600">{registro.horario}</p>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}