import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { TRPCClientError } from "@trpc/client";
import { useCallback, useEffect, useMemo } from "react";

type UseAuthOptions = {
  redirectOnUnauthenticated?: boolean;
  redirectPath?: string;
};

export function useAuth(options?: UseAuthOptions) {
  const { redirectOnUnauthenticated = false, redirectPath } = options ?? {};
  const utils = trpc.useUtils();

  const authDisabled =
    import.meta.env.VITE_DISABLE_AUTH === "true" ||
    import.meta.env.VITE_DEV_MODE === "true";

  // Lazy-evaluate login URL only when needed
  const loginUrl = useMemo(() => {
    if (authDisabled || !redirectOnUnauthenticated) return null;
    return redirectPath ?? getLoginUrl();
  }, [authDisabled, redirectOnUnauthenticated, redirectPath]);

  const meQuery = trpc.auth.me.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: false,
    enabled: !authDisabled,
  });

  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => {
      utils.auth.me.setData(undefined, null);
    },
  });

  const logout = useCallback(async () => {
    try {
      await logoutMutation.mutateAsync();
    } catch (error: unknown) {
      if (
        error instanceof TRPCClientError &&
        error.data?.code === "UNAUTHORIZED"
      ) {
        return;
      }
      throw error;
    } finally {
      utils.auth.me.setData(undefined, null);
      await utils.auth.me.invalidate();
    }
  }, [logoutMutation, utils]);

  const fakeUser = authDisabled
    ? {
        id: 1,
        openId: "dev-user-123",
        name: "Developer",
        email: "dev@example.com",
        loginMethod: "dev-mode",
        lastSignedIn: new Date(),
      }
    : null;

  const state = useMemo(() => {
    localStorage.setItem(
      "manus-runtime-user-info",
      JSON.stringify(meQuery.data ?? fakeUser)
    );
    return {
      user: authDisabled ? fakeUser : meQuery.data ?? null,
      loading: authDisabled ? false : meQuery.isLoading || logoutMutation.isPending,
      error: meQuery.error ?? logoutMutation.error ?? null,
      isAuthenticated: authDisabled || Boolean(meQuery.data),
    };
  }, [
    meQuery.data,
    meQuery.error,
    meQuery.isLoading,
    logoutMutation.error,
    logoutMutation.isPending,
  ]);

  useEffect(() => {
    if (!redirectOnUnauthenticated) return;
    if (meQuery.isLoading || logoutMutation.isPending) return;
    if (state.user) return;
    if (typeof window === "undefined") return;
    if (!loginUrl) return;
    if (window.location.pathname === loginUrl) return;

    window.location.href = loginUrl;
  }, [
    redirectOnUnauthenticated,
    loginUrl,
    logoutMutation.isPending,
    meQuery.isLoading,
    state.user,
  ]);

  return {
    ...state,
    refresh: () => meQuery.refetch(),
    logout,
  };
}
