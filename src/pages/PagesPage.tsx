import { useEffect } from "react";
import { useSelector, useDispatch, shallowEqual } from "react-redux";
import UniversalTable from "../components/UniversalTable";
import type { RootState, EntityWithId } from "../store";
import { setEntityData } from "../store";
import { pagesMock } from "../utils/mocks";

export default function PagesPage() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(
      setEntityData({
        entity: "pages",
        data: pagesMock as unknown as EntityWithId[],
      })
    );
  }, [dispatch]);

  const data = useSelector(
    (s: RootState) => (s.data["pages"] ?? []) as EntityWithId[],
    shallowEqual
  );

  return (
    <div>
      <h2 className="text-2xl mb-4">Pages</h2>
      <UniversalTable
        data={data}
        entityName="pages"
        defaultSort={{ accessor: "id", dir: "asc" }}
      />
    </div>
  );
}
