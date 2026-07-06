"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Toast } from "@/components/Toast";

/** Shows the "workout saved" toast after LoggingScreen redirects here with
 * `?saved=1` - the logging screen itself unmounts on navigate, so it can't
 * show its own toast for a confirmation the user needs to see on arrival. */
export function SavedToast({ message }: { message: string }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [visible, setVisible] = useState(searchParams.get("saved") === "1");

  useEffect(() => {
    if (!visible) return;
    router.replace("/");
    const timer = setTimeout(() => setVisible(false), 2400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  return <Toast message={visible ? message : null} />;
}
