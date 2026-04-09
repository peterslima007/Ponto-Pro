export default function DashboardPage() {
    return (
        <section className="space-y-6">
            <div className="rounded-3xl bg-white p-6 shadow-xl">
                <h1 className="text-3xl font-bold text-slate-900">
                    Dashboard
                </h1>
                <p className="mt-3 text-slate-600">
                    Aqui vamos mostrar o resumo do dia, horas trabalhadas, retorno previsto
                    e saída prevista.
                </p>
            </div>
        </section>
    );
}