import { useState } from "react";
import { LogoSVG } from "@/SVG/SVGs";
import { IconBrandGoogleFilled } from "@tabler/icons-react";
import { useNavigate } from "react-router-dom";
import { authApi } from "@/lib/authApi";
import { SwissButton, SwissInput } from "@shared";

interface Props {
  isSignUpActive: boolean;
  setIsSignUpActive: (value: boolean) => void;
}

export const SignIn = ({ setIsSignUpActive }: Props) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const navigate = useNavigate();

  const onSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const result = await authApi.signIn(email, password);
      if (!result.hasProfile) {
        navigate("/get-details");
      } else {
        navigate("/");
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Invalid email or password."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const onGoogleSignIn = () => {
    setErrorMsg(null);
    const redirectTo = `${window.location.origin}${import.meta.env.BASE_URL}auth/callback`;
    authApi.startGoogleSignIn(redirectTo);
  };

  return (
    <div className="flex flex-col items-start gap-6 w-full">
      <div className="flex items-center gap-3">
        <div className="w-7 h-7 flex items-center justify-center" aria-hidden="true">
          <LogoSVG fillColor="#000000" />
        </div>
        <span className="text-lg font-medium text-[#000000]">ZenTask</span>
      </div>

      <div className="border-b border-[#E5E7EB] pb-4 w-full">
        <p className="eyebrow !text-xs mb-1">Authentication</p>
        <h1 className="text-2xl font-light text-[#000000]">Sign In</h1>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="w-full border border-[#000000] border-t-2 bg-[#F5F1E8] text-[#000000] px-3.5 py-2.5 text-xs"
        >
          {errorMsg}
        </div>
      )}

      <form onSubmit={onSignIn} className="flex flex-col gap-4 w-full">
        <div className="space-y-1.5">
          <label className="eyebrow !text-xs block">Email</label>
          <SwissInput
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            ariaLabel="Email address"
          />
        </div>

        <div className="space-y-1.5">
          <label className="eyebrow !text-xs block">Password</label>
          <SwissInput
            value={password}
            onChangeText={setPassword}
            placeholder="Enter password"
            secureTextEntry
            ariaLabel="Password"
          />
        </div>

        <SwissButton
          type="submit"
          variant="primary"
          size="md"
          disabled={submitting}
          className="w-full mt-2"
          label={submitting ? "Signing In..." : "Sign In"}
        />
      </form>

      <div className="w-full flex items-center gap-3">
        <div className="h-px bg-[#E5E7EB] flex-1" />
        <span className="eyebrow !text-[11px]">Or</span>
        <div className="h-px bg-[#E5E7EB] flex-1" />
      </div>

      <SwissButton
        variant="outline"
        size="md"
        className="w-full"
        onPress={onGoogleSignIn}
      >
        <IconBrandGoogleFilled size={15} />
        <span>Continue with Google</span>
      </SwissButton>

      <div className="flex items-center justify-between w-full text-xs pt-2 border-t border-[#E5E7EB]">
        <span className="text-[#4B5563]">New to ZenTask?</span>
        <button
          type="button"
          onClick={() => setIsSignUpActive(true)}
          className="uppercase tracking-[0.1em] text-[#000000] underline underline-offset-4 hover:text-[#4B5563]"
        >
          Create Account
        </button>
      </div>
    </div>
  );
};
