import { SessionProducts } from "@/modules/products/presentation/session-products";

export default function NewProductRoute(): React.JSX.Element {
  return <SessionProducts view={{ kind: "create" }} />;
}
