export interface User {
    id: string; // Changed to string for Dataverse GUID
    name: string;
    email: string;
    role: "Admin" | "Case Manager" | "Fee Earner" | "User";
    status: "Active" | "Inactive";
    createdAt: string;
}