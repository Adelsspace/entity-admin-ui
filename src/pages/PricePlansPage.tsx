import { useEffect } from "react";
import { useSelector, useDispatch, shallowEqual } from "react-redux";
import UniversalTable from "../components/UniversalTable";
import type { RootState, EntityWithId } from "../store";
import { setEntityData } from "../store";
import { pricesMock } from "../utils/mocks";

export default function PricePlansPage() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(
      setEntityData({
        entity: "prices",
        data: pricesMock as unknown as EntityWithId[],
      })
    );
  }, [dispatch]);

  const data = useSelector(
    (s: RootState) => (s.data["prices"] ?? []) as EntityWithId[],
    shallowEqual
  );

  return (
    <div>
      <h2 className="text-2xl mb-4">Price Plans</h2>
      <UniversalTable
        data={data}
        entityName="prices"
        defaultSort={{ accessor: "id", dir: "asc" }}
      />
    </div>
  );
}
