import { useEffect, useMemo, useState } from "react";

import { getBlockedTimes, type BlockedTimesQuery, type ScheduleAvailability } from "../_api/get-blocked-times";

type BlockedTimesResult = { query: BlockedTimesQuery } & (
  | { availability: ScheduleAvailability; error?: never }
  | { availability?: never; error: string }
);

export function useBlockedTimes({ userId, date, serviceId }: BlockedTimesQuery) {
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<BlockedTimesResult | null>(null);
  const query = useMemo(
    () => date && serviceId ? { userId, date, serviceId, revision } : null,
    [userId, date, serviceId, revision],
  );
  const currentResult = result?.query === query ? result : null;

  useEffect(() => {
    if (!query) return;

    const controller = new AbortController();
    const { signal } = controller;

    getBlockedTimes(query, signal).then(
      (availability) => {
        if (!signal.aborted) setResult({ query, availability });
      },
      () => {
        if (!signal.aborted) {
          setResult({ query, error: "Não foi possível consultar os horários." });
        }
      },
    );

    return () => controller.abort();
  }, [query]);

  return {
    availability: currentResult?.availability,
    error: currentResult?.error,
    isLoading: query !== null && currentResult === null,
    reload: () => setRevision((value) => value + 1),
  };
}
