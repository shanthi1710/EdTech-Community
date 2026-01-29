import { signInWithGooglePopup } from "../firebase/firebase";
import toast from "react-hot-toast";

export async function GoogleAuthHandler(googleAuthMutation, login, navigate) {
  const toastId = toast.loading("Signing in with Google...");

  try {
    const result = await signInWithGooglePopup();
    const user = result.user;

    const email = user.email;
    const name = user.displayName;

    const res = await googleAuthMutation({
      variables: { name, email },
    });

    login(res.data.googleAuth.token);

    toast.success("Google sign-in successful!");
    navigate("/feed");

  } catch (err) {
    console.error("Google Auth Error:", err);
    toast.error(err.message || "Google authentication failed.");
  } finally {
    toast.dismiss(toastId);
  }
}
