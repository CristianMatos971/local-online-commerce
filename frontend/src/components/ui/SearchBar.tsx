import { useState } from "react"

type SearchBarProps = {
    value?: string
    onSearch: (query: string) => void
    placeholder?: string
}

export default function SearchBar({
    value = "",
    onSearch,
    placeholder = "Procurar produtos..."
}: SearchBarProps) {
    const [query, setQuery] = useState(value)

    function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
        const v = e.target.value
        setQuery(v)
        onSearch(v)
    }

    return (
        <input
            value={query}
            onChange={handleChange}
            placeholder={placeholder}
            className="
                w-full
                max-w-md
                px-4 py-2
                border
                rounded-lg
                focus:outline-none
                focus:ring-2
                focus:ring-blue-500
            "
        />
    )
}
