import type { ReactNode } from "react";

/** Pictures of the rooms beside the board. They wait until `show`, so they never hold the board up. Without a script nothing will ever say so, and they are simply there. */
export const Later = ({ show, children }: { show: boolean; children: ReactNode }) => (show ? children : <noscript>{children}</noscript>);
