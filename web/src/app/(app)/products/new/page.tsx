import { ProductsScreen } from "@/modules/products/presentation/products-screen";

export default function NewProductRoute(): React.JSX.Element {
  return <ProductsScreen view={{ kind: "create" }} />;
}
