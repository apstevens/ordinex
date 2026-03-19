import { type Configuration } from "@azure/msal-browser";

export const msalConfig: Configuration = {
	auth: {
		clientId: "a2c0bb3e-2ccd-480e-9c85-4325e1220f64",
		authority: "https://login.microsoftonline.com/7302fdec-dc4c-4b03-a18a-ccc58eeaac01",
		redirectUri: "http://localhost:5173",
	},
	cache: {
		cacheLocation: "localStorage",
	},
};

export const dataverseScope = [
	"https://org55148b20.crm11.dynamics.com/user_impersonation",
];
