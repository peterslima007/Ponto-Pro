type Props = {
    onEntrar: () => void;
};

export default function LoginPage({ onEntrar }: Props) {
    return (
        <div className="flex min-h-screen items-center justify-center">
            <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl">
                <h1 className="text-3xl font-bold text-slate-900">
                    Ponto Pro
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                    Sistema inteligente de controle de ponto
                </p>

                <p className="mt-4 text-slate-600">
                    Entre para acessar seu sistema.
                </p>

                <div className="mt-6 space-y-4">
                    <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            E-mail
                        </label>
                        <input
                            type="email"
                            placeholder="seuemail@empresa.com"
                            className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Senha
                        </label>
                        <input
                            type="password"
                            placeholder="••••••••"
                            className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500"
                        />
                    </div>

                    <button
                        type="button"
                        onClick={onEntrar}
                        className="w-full rounded-2xl bg-blue-600 py-3 font-bold text-white transition hover:opacity-95"
                    >
                        Entrar
                    </button>
                </div>
            </div>
        </div>
    );
}