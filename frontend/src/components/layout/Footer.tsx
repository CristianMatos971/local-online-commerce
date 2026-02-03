export function Footer() {
    return (
        <footer className="bg-blue-900 text-blue-100 mt-16">
            <div
                className="
                    max-w-7xl
                    mx-auto
                    px-4
                    py-8
                    flex
                    flex-col
                    gap-4
                    text-sm
                    md:flex-row
                    md:items-center
                    md:justify-between
                "
            >
                <span className="opacity-80">
                    © 2026 LocalCommerce. All rights reserved.
                </span>

                <span className="opacity-60">
                    Desenvolvido por <strong className="opacity-90">Cristian Matos</strong>
                </span>
            </div>
        </footer>
    )
}
