"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { checkSession, getMe } from "../../lib/api/clientApi";
import { useAuthStore } from "../../lib/store/authStore";

export default function AuthProvider({ children }: { children: ReactNode }) {
  const setUser = useAuthStore((state) => state.setUser);
  const clearIsAuthenticated = useAuthStore(
    (state) => state.clearIsAuthenticated,
  );
  const hasStarted = useRef(false);

  useEffect(() => {
    if (hasStarted.current) return;
    hasStarted.current = true;

    async function syncAuth() {
      try {
        const session = await checkSession();
        if (!session.success) {
          clearIsAuthenticated();
          return;
        }
        const user = await getMe();
        setUser(user);
      } catch {
        clearIsAuthenticated();
      }
    }
    void syncAuth();
  }, [clearIsAuthenticated, setUser]);

  return children;
}
