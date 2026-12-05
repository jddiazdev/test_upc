import { ProductsScreen } from "@/modules/products/presentation/products-screen";

interface RouteProps {
  readonly params: Promise<{ id: string }>;
}

export default async function ProductDetailRoute({ params }: RouteProps): Promise<React.JSX.Element> {
  const { id } = await params;
  return <ProductsScreen view={{ kind: "detail", rawId: id }} />;
}
