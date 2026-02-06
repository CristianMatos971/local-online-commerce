export type Product = {
    id: string
    name: string
    description: string
    price: number
    imageUrls: string[]
    category: string
    stock: number
    createdAt?: string;
}