import { useLocation, useNavigate } from "react-router";
import LoginForm from "../../components/auth/LoginForm.jsx";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/benificiary";
  const initialCustomerId = location.state?.customerId || "";

  return (
    <LoginForm
      initialCustomerId={initialCustomerId}
      onSuccess={() => {
        navigate(redirectTo, { replace: true });
      }}
    />
  );
}
