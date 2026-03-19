import { useMsal } from "@azure/msal-react";

export function UserRoles() {
    const { accounts } = useMsal();

    if ( accounts.length === 0) return { roles: [], isAdmin: false};

    const account = accounts[0];

    const roles = (account.idTokenClaims?.roles as string[]) || [];

    return {
        roles,
        isAdmin: roles.includes("Admin"),
    };
}