import type { Team, FeeEarner } from "../types/team";

const TEAMS_ENTITY = "cm_teams";
const FEE_EARNERS_ENTITY = "cm_feeearners";

// Dataverse API call function type
type DataverseCall = (path: string, options?: RequestInit) => Promise<{
  value?: unknown[];
  [key: string]: unknown;
}>;

/**
 * Get all teams
 */
export async function getTeams(call: DataverseCall): Promise<Team[]> {
  const response = await call(
    `${TEAMS_ENTITY}?$select=cm_teamid,cm_name,cm_description,createdon&$orderby=cm_name asc`
  );
  return (response.value || []) as Team[];
}

/**
 * Create a new team
 */
export async function createTeam(
  call: DataverseCall,
  team: Partial<Team>
): Promise<void> {
  await call(TEAMS_ENTITY, {
    method: "POST",
    body: JSON.stringify({
      cm_name: team.cm_name,
      cm_description: team.cm_description,
    }),
  });
}

/**
 * Update an existing team
 */
export async function updateTeam(
  call: DataverseCall,
  teamId: string,
  team: Partial<Team>
): Promise<void> {
  await call(`${TEAMS_ENTITY}(${teamId})`, {
    method: "PATCH",
    body: JSON.stringify({
      cm_name: team.cm_name,
      cm_description: team.cm_description,
    }),
  });
}

/**
 * Delete a team
 */
export async function deleteTeam(
  call: DataverseCall,
  teamId: string
): Promise<void> {
  await call(`${TEAMS_ENTITY}(${teamId})`, {
    method: "DELETE",
  });
}

/**
 * Get all fee earners
 */
export async function getFeeEarners(
  call: DataverseCall
): Promise<FeeEarner[]> {
  const response = await call(
    `${FEE_EARNERS_ENTITY}?$select=cm_feeearnerid,cm_name,cm_email,_cm_team_value&$expand=cm_Team($select=cm_name)&$orderby=cm_name asc`
  );
  return (response.value || []) as FeeEarner[];
}

/**
 * Get fee earners for a specific team
 */
export async function getTeamMembers(
  call: DataverseCall,
  teamId: string
): Promise<FeeEarner[]> {
  const response = await call(
    `${FEE_EARNERS_ENTITY}?$filter=_cm_team_value eq ${teamId}&$select=cm_feeearnerid,cm_name,cm_email&$orderby=cm_name asc`
  );
  return (response.value || []) as FeeEarner[];
}

/**
 * Assign a fee earner to a team
 */
export async function assignFeeEarnerToTeam(
  call: DataverseCall,
  feeEarnerId: string,
  teamId: string
): Promise<void> {
  await call(`${FEE_EARNERS_ENTITY}(${feeEarnerId})`, {
    method: "PATCH",
    body: JSON.stringify({
      "cm_Team@odata.bind": `/cm_teams(${teamId})`,
    }),
  });
}

/**
 * Remove a fee earner from a team
 */
export async function removeFeeEarnerFromTeam(
  call: DataverseCall,
  feeEarnerId: string
): Promise<void> {
  await call(`${FEE_EARNERS_ENTITY}(${feeEarnerId})`, {
    method: "PATCH",
    body: JSON.stringify({
      "cm_Team@odata.bind": null,
    }),
  });
}
