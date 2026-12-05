import { SessionProducts } from "@/modules/products/presentation/session-products";

interface RouteProps {
  readonly params: Promise<{ id: string }>;
}

export default async function EditProductRoute({ params }: RouteProps): Promise<React.JSX.Element> {
  const { id } = await params;
  return <SessionProducts view={{ kind: "edit", rawId: id }} />;
}
