import { useLocation, useNavigate } from "react-router";
import RegisterForm from "../../components/auth/RegisterForm.jsx";

export default function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/benificiary";

  return (
    <RegisterForm
      onSuccess={() => {
        navigate(redirectTo, { replace: true });
      }}
    />
  );
}
