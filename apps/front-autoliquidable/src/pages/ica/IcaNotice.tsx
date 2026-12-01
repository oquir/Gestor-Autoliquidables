// Tarjeta y no Dialog a proposito: no hay nada detras que seguir usando, un modal solo agregaria un boton de cerrar sin destino.
const IcaNotice = ({ title, description }: { title: string; description: string }) => (
    <section className="card flex flex-col items-center gap-2 rounded-lg bg-white p-6 text-center">
        <h2 className="text-lg font-semibold text-slate-800">{title}</h2>
        <p className="text-sm text-slate-600">{description}</p>
    </section>
);

export default IcaNotice;
