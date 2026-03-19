import type { User } from "../types/users";

export type { User };

// Dataverse system user entity mappings
interface DataverseUser {
  systemuserid: string;
  fullname: string;
  internalemailaddress: string;
  isdisabled: boolean;
  createdon: string;
  // Add security role information via expand
  systemuserroles_association?: Array<{
    roleid: string;
    name: string;
  }>;
}

interface DataverseResponse<T> {
  value: T[];
}

// Map Dataverse user to app User type
function mapDataverseUser(dvUser: DataverseUser): User {
  // You'll need to determine role based on security roles
  // This is a simplified mapping - adjust based on your actual role structure
  const role = determineUserRole(dvUser);

  return {
    id: dvUser.systemuserid,
    name: dvUser.fullname,
    email: dvUser.internalemailaddress,
    role: role,
    status: dvUser.isdisabled ? "Inactive" : "Active",
    createdAt: new Date(dvUser.createdon).toISOString().split("T")[0],
  };
}

// Determine user role based on security roles
function determineUserRole(dvUser: DataverseUser): User["role"] {
  // This is a placeholder - you'll need to map Dataverse security roles to your app roles
  // Common approach: check role name or roleid
  const roles = dvUser.systemuserroles_association || [];

  if (roles.some(r => r.name?.includes("System Administrator"))) {
    return "Admin";
  }
  if (roles.some(r => r.name?.includes("Case Manager"))) {
    return "Case Manager";
  }
  if (roles.some(r => r.name?.includes("Fee Earner"))) {
    return "Fee Earner";
  }
  return "User";
}

export async function getUsers(call: (path: string, options?: RequestInit) => Promise<DataverseResponse<DataverseUser>>): Promise<User[]> {
  const response = await call(
    "systemusers?$select=systemuserid,fullname,internalemailaddress,isdisabled,createdon&$expand=systemuserroles_association($select=name,roleid)&$filter=isdisabled eq false " +
    "and accessmode eq 0 " +
    "and not startswith(fullname, '%23') " + // %23 is URL encoded '#'
    "and fullname ne 'INTEGRATION'"
  );

  return response.value.map(mapDataverseUser);
}

export async function createUser(
  call: (path: string, options?: RequestInit) => Promise<User>,
  userData: Partial<User>
): Promise<void> {
  // Note: Creating system users in Dataverse typically requires admin privileges
  // and may need to be done through the Admin Center or special APIs
  await call("systemusers", {
    method: "POST",
    body: JSON.stringify({
      fullname: userData.name,
      internalemailaddress: userData.email,
      isdisabled: userData.status === "Inactive",
    }),
  });
}

export async function updateUser(
  call: (path: string, options?: RequestInit) => Promise<User>,
  userId: string,
  userData: Partial<User>
): Promise<void> {
  await call(`systemusers(${userId})`, {
    method: "PATCH",
    body: JSON.stringify({
      fullname: userData.name,
      internalemailaddress: userData.email,
      isdisabled: userData.status === "Inactive",
    }),
  });
}

export async function deleteUser(
  call: (path: string, options?: RequestInit) => Promise<User>,
  userId: string
): Promise<void> {
  // Note: In Dataverse, you typically disable users rather than delete them
  await call(`systemusers(${userId})`, {
    method: "PATCH",
    body: JSON.stringify({
      isdisabled: true,
    }),
  });
}
