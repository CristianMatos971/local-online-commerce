export function Navbar() {
    return (
        <header className="bg-blue-900 text-white">
            <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">

                <h1 className="text-xl font-bold tracking-wide">
                    <a href="/" className="hover:text-blue-300 transition">
                        LocalCommerce
                    </a>
                </h1>

                <div className="hidden md:flex gap-6 text-sm">
                    <a className="hover:underline" href="#">Carrinho</a>
                    <a className="hover:underline" href="/admin">Admin</a>
                </div>
            </div>
        </header>
    )
}
