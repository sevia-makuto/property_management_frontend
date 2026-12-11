
import { Link } from "react-router-dom";
import { MailCheck, ShieldCheck } from "lucide-react";

import AuthLayout from "../components/AuthLayout";
import "./Register.css";

function Register() {
    return (
        <AuthLayout
            title="Landlord registration"
            subtitle="Join Manageasy and manage your properties with ease."
        >
            <div className="register-invitation-notice">

                <div className="register-invitation-icon">
                    <MailCheck size={48} />
                </div>

                <h3>Invitation required</h3>

                <p>
                    Landlord registration on Manageasy is currently
                    available by invitation only.
                </p>

                <p>
                    A Platform Administrator must send you an invitation
                    email before you can create your landlord account.
                </p>

                <div className="register-invitation-info">
                    <ShieldCheck size={20} />

                    <span>
                        Your invitation contains a secure link that
                        allows you to complete your registration.
                    </span>
                </div>

                <Link
                    to="/login"
                    className="register-submit register-login-link"
                >
                    Continue to login
                </Link>

                <p className="register-login">
                    Already received an invitation?{" "}
                    <span>
                        Open the registration link in your invitation email.
                    </span>
                </p>

            </div>
        </AuthLayout>
    );
}

export default Register;
