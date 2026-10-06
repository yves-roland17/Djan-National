import { http, unwrapList } from '@/services/http'
import type { Category, Product } from '@/types'

/** PostgreSQL/TypeORM renvoie souvent les `decimal` sous forme de chaînes : on force les nombres. */
function normalizeProduct(p: Product): Product {
  return {
    ...p,
    price: Number(p.price),
    discountPrice: p.discountPrice == null ? null : Number(p.discountPrice),
    stock: Number(p.stock),
  }
}

export async function fetchProducts(): Promise<Product[]> {
  const { data } = await http.get<Product[] | { data: Product[] }>('/products')
  return unwrapList(data).map(normalizeProduct)
}

export async function fetchProduct(id: string | number): Promise<Product> {
  const { data } = await http.get<Product | { data: Product }>(`/products/${id}`)
  return normalizeProduct('data' in data && !('name' in data) ? data.data : (data as Product))
}

export async function fetchCategories(): Promise<Category[]> {
  const { data } = await http.get<Category[] | { data: Category[] }>('/categories')
  return unwrapList(data)
}
