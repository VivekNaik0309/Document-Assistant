"use client";

import { RefObject, useEffect } from "react";

export function useAutoScroll(
  ref: RefObject<HTMLElement>,
  dependency: unknown
) {
  useEffect(() => {
    if (!ref.current) {
      return;
    }

    ref.current.scrollTop = ref.current.scrollHeight;
  }, [ref, dependency]);
}
