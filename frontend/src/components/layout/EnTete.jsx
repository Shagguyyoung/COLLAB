/** Titre de page sur verre, avec ses actions à droite. */
export default function EnTete({ titre, children }) {
    return (
        <header className="verre flex flex-wrap items-center justify-between gap-4 px-6 py-5">
            <h1 className="font-display text-2xl font-semibold text-ink">{titre}</h1>
            {children}
        </header>
    );
}
