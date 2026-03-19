import { dataverseFetch } from "./dataverse";

export async function getMatters(token: string) {
    return dataverseFetch(
        token,
        "cm_matters?$select=cm_name,cm_stage,createdon"
    )
}

export async function createMatter(token: string) {
    return dataverseFetch(token, "cm_matters", {
        method: "POST",
        body: JSON.stringify({
            cm_name: "Test Matter " + new Date().toISOString(),
        }),
    });
}