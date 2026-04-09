import { useState } from "react";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import RegistroPage from "./pages/RegistroPage";
import HistoricoPage from "./pages/HistoricoPage";
import ConfiguracoesPage from "./pages/ConfiguracoesPage";

type Pagina =
  | "login"
  | "dashboard"
  | "registro"
  | "historico"
  | "configuracoes";

export default function App() {
  const [pagina, setPagina] = useState<Pagina>("login");

  const botaoBase =
    "rounded-xl px-4 py-2 text-sm font-semibold transition";

  const botaoAtivo =
    "bg-blue-600 text-white shadow";

  const botaoInativo =
    "bg-white text-slate-700 hover:bg-slate-100";

  const mostrarMenu = pagina !== "login";

  return (
    <div className="min-h-screen bg-slate-100">
      {mostrarMenu && (
        <nav className="border-b border-slate-200 bg-white shadow-sm">
          <div className="mx-auto flex max-w-7xl flex-wrap gap-3 p-4">
            <button
              type="button"
              onClick={() => setPagina("dashboard")}
              className={`${botaoBase} ${pagina === "dashboard" ? botaoAtivo : botaoInativo
                }`}
            >
              Dashboard
            </button>

            <button
              type="button"
              onClick={() => setPagina("registro")}
              className={`${botaoBase} ${pagina === "registro" ? botaoAtivo : botaoInativo
                }`}
            >
              Registrar
            </button>

            <button
              type="button"
              onClick={() => setPagina("historico")}
              className={`${botaoBase} ${pagina === "historico" ? botaoAtivo : botaoInativo
                }`}
            >
              Histórico
            </button>

            <button
              type="button"
              onClick={() => setPagina("configuracoes")}
              className={`${botaoBase} ${pagina === "configuracoes" ? botaoAtivo : botaoInativo
                }`}
            >
              Configurações
            </button>
          </div>
        </nav>
      )}

      <main className="mx-auto max-w-7xl p-4 md:p-6">
        {pagina === "login" && (
          <LoginPage onEntrar={() => setPagina("dashboard")} />
        )}

        {pagina === "dashboard" && <DashboardPage />}

        {pagina === "registro" && <RegistroPage />}

        {pagina === "historico" && <HistoricoPage />}

        {pagina === "configuracoes" && <ConfiguracoesPage />}
      </main>
    </div>
  );
}