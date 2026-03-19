import { useMsal } from "@azure/msal-react";
import { dataverseScope } from "../auth/msalConfig";
import "../styles/login.css";
export default function Login() {
    const { instance } = useMsal();

    const handleLogin = async () => {
        await instance.loginRedirect({
            scopes: dataverseScope,
        });
    };

    return (
      <div className="login-wrapper">
        <div className="brand-panel">
          <div className="brand-content">
            <h1 className="brand-name">Ordinex</h1>
            <p className="brand-tagline">Precision in every matter</p>
          </div>
        </div>

        <div className="login-panel">
          <div className="login-card">
            <h2>Your workspace awaits</h2>
            <p className="login-subtitle">
              Secure access to your case workspace
            </p>

            <button className="login-button" onClick={handleLogin}>Log in</button>
          </div>
        </div>
      </div>
    );
}