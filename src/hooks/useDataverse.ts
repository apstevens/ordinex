import { useMsal } from "@azure/msal-react";
import { dataverseScope } from "../auth/msalConfig";
import { useCallback } from "react";

const BASE_URL = "https://org55148b20.crm11.dynamics.com/api/data/v9.2/";

export function useDataverse() {
  const { instance, accounts } = useMsal();

  const call = useCallback(
    async (path: string, options: RequestInit = {}) => {
      if (accounts.length === 0) {
        throw new Error("No account available");
      }

      const response = await instance.acquireTokenSilent({
        account: accounts[0],
        scopes: dataverseScope,
      });

      const token = response.accessToken;

      const res = await fetch(`${BASE_URL}${path}`, {
        ...options,
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
          "Content-Type": "application/json",
          Prefer: 'odata.include-annotations="*"',
          ...options.headers,
        },
      });

      if (!res.ok) {
        const error = await res.text();
        throw new Error(error);
      }

      if (res.status === 204) {
        return null;
      }

      return res.json();
    },
    [instance, accounts]
  );

  return { call };
}