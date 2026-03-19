import type { User } from "./userService";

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

// Dataverse user from role association
interface DataverseRoleUser {
  systemuserid: string;
  fullname: string;
  internalemailaddress: string;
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

// Map Dataverse role user to app User type
function mapDataverseRoleUser(dvUser: DataverseRoleUser): User {
  return {
    id: dvUser.systemuserid,
    name: dvUser.fullname,
    email: dvUser.internalemailaddress,
    role: "User", // Role information not available in this context
    status: "Active",
    createdAt: "",
  };
}

// Get users assigned to a specific role
export async function getUsersByRole(
  call: (path: string, options?: RequestInit) => Promise<{ value: DataverseRoleUser[] }>,
  roleId: string
): Promise<User[]> {
  const response = await call(
    `roles(${roleId})/systemuserroles_association?$select=systemuserid,fullname,internalemailaddress`
  );

  return response.value.map(mapDataverseRoleUser);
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
