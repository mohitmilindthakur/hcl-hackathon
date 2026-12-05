import { useState, useMemo, useCallback } from "react";

export function useMaskOnBlur({ initialMasked = true } = {}) {
  const [masked, setMasked] = useState(initialMasked);

  const onFocus = useCallback(() => setMasked(false), []);
  const onBlur = useCallback(() => setMasked(true), []);

  const maskProps = useMemo(
    () => ({ type: masked ? "password" : "text", onFocus, onBlur }),
    [masked, onFocus, onBlur],
  );

  return { masked, maskProps };
}
