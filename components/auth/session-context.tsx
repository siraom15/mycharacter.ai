"use client";

import { createContext, useContext } from "react";

const SessionContext = createContext<{ signedIn: boolean }>({ signedIn: false });

/** Whether someone is signed in, decided by the middleware and passed down by the app layout. */
export function SessionProvider({ signedIn, children }: { signedIn: boolean; children: React.ReactNode }) {
  return <SessionContext.Provider value={{ signedIn }}>{children}</SessionContext.Provider>;
}

export const useSession = () => useContext(SessionContext);
