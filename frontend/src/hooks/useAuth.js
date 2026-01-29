import { useSelector, useDispatch } from "react-redux";
import { loginSuccess, logout } from "../store/authSlice";

export default function useAuth() {
  const auth = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  return {
    user: auth.user,
    token: auth.token,
    login: (token) => dispatch(loginSuccess(token)),
    logout: () => dispatch(logout()),
  };
}
