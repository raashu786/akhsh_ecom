import { Navigate } from "react-router-dom";

interface Props {
  children: JSX.Element;
  role?: "ROLE_ADMIN" | "ROLE_SELLER";
}

const ProtectedRoute = ({ children, role }: Props) => {

  const token = localStorage.getItem("jwt");
  const userRole = localStorage.getItem("role");

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (role && role !== userRole) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
