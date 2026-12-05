import { SessionProducts } from "@/modules/products/presentation/session-products";

interface RouteProps {
  readonly params: Promise<{ id: string }>;
}

export default async function ProductDetailRoute({ params }: RouteProps): Promise<React.JSX.Element> {
  const { id } = await params;
  return <SessionProducts view={{ kind: "detail", rawId: id }} />;
}
