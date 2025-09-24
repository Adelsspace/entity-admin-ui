import { useEffect } from "react";
import { useSelector, useDispatch, shallowEqual } from "react-redux";
import UniversalTable from "../components/UniversalTable";
import type { RootState, EntityWithId } from "../store";
import { setEntityData } from "../store";
import { productsMock } from "../utils/mocks";

export default function ProductsPage() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(
      setEntityData({
        entity: "products",
        data: productsMock as unknown as EntityWithId[],
      })
    );
  }, [dispatch]);

  const data = useSelector(
    (s: RootState) => (s.data["products"] ?? []) as EntityWithId[],
    shallowEqual
  );

  return (
    <div>
      <h2 className="text-2xl mb-4">Products</h2>
      <UniversalTable
        data={data}
        entityName="products"
        defaultSort={{ accessor: "id", dir: "asc" }}
      />
    </div>
  );
}
