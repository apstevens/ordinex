// Dataverse Role entity mappings
interface DataverseRole {
  roleid: string;
  name: string;
  businessunitid: {
    businessunitid: string;
    name: string;
  };
  iscustomizable?: {
    Value: boolean;
  };
}

export interface Role {
  id: string;
  name: string;
  businessUnit: string;
  isCustomizable: boolean;
  userCount?: number;
}

// Map Dataverse role to app Role type
function mapDataverseRole(dvRole: DataverseRole): Role {
  return {
    id: dvRole.roleid,
    name: dvRole.name,
    businessUnit: dvRole.businessunitid?.name || "Unknown",
    isCustomizable: dvRole.iscustomizable?.Value ?? true,
  };
}

// Get all security roles
export async function getRoles(
  call: (path: string, options?: RequestInit) => Promise<{ value: DataverseRole[] }>
): Promise<Role[]> {
  const response = await call(
    "roles?$select=roleid,name" +
    "&$expand=businessunitid($select=name)" +
    "&$filter=iscustomizable/Value eq true" // Only show customizable roles
  );

  return response.value.map(mapDataverseRole);
}

// Get users assigned to a specific role
export async function getUsersByRole(
  call: (path: string, options?: RequestInit) => Promise<{ value: unknown[] }>,
  roleId: string
): Promise<unknown[]> {
  const response = await call(
    `roles(${roleId})/systemuserroles_association?$select=systemuserid,fullname,internalemailaddress`
  );

  return response.value;
}

// Assign role to user
export async function assignRoleToUser(
  call: (path: string, options?: RequestInit) => Promise<void | null>,
  userId: string,
  roleId: string
): Promise<void> {
  await call(`systemusers(${userId})/systemuserroles_association/$ref`, {
    method: "POST",
    body: JSON.stringify({
      "@odata.id": `https://org55148b20.crm11.dynamics.com/api/data/v9.2/roles(${roleId})`,
    }),
  });
}

// Remove role from user
export async function removeRoleFromUser(
  call: (path: string, options?: RequestInit) => Promise<void | null>,
  userId: string,
  roleId: string
): Promise<void> {
  await call(
    `systemusers(${userId})/systemuserroles_association(${roleId})/$ref`,
    {
      method: "DELETE",
    }
  );
}

// Get user's assigned roles
export async function getUserRoles(
  call: (path: string, options?: RequestInit) => Promise<{ value: DataverseRole[] }>,
  userId: string
): Promise<Role[]> {
  const response = await call(
    `systemusers(${userId})/systemuserroles_association?$select=roleid,name&$expand=businessunitid($select=name)`
  );

  return response.value.map(mapDataverseRole);
}
