import { useEffect, useState } from "react";

export default function useAdminList(load) {
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    load(controller.signal)
      .then((rows) => {
        if (!Array.isArray(rows)) throw new Error("Expected a list.");
        if (!controller.signal.aborted) setResult({ load, revision, rows });
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setResult({
            load,
            revision,
            error: error.response?.status === 403
              ? "This account no longer has admin access."
              : "Couldn't load this list. Try again.",
          });
        }
      });

    return () => controller.abort();
  }, [load, revision]);

  const current = result?.load === load && result.revision === revision ? result : null;
  return {
    rows: current?.rows,
    error: current?.error,
    reload: () => setRevision((value) => value + 1),
  };
}
