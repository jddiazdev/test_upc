import { SessionProducts } from "@/modules/products/presentation/session-products";

export default function ProductsRoute(): React.JSX.Element {
  return <SessionProducts view={{ kind: "list" }} />;
}
