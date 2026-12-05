import { ProductsScreen } from "@/modules/products/presentation/products-screen";

export default function ProductsRoute(): React.JSX.Element {
  return <ProductsScreen view={{ kind: "list" }} />;
}
