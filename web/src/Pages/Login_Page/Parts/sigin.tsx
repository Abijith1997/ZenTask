import { useState } from "react";
import { LogoSVG } from "@/SVG/SVGs";
import { IconBrandGoogleFilled } from "@tabler/icons-react";
import { supabase } from "@/supabaseClient";
import { useNavigate } from "react-router-dom";
import { handleSignIn } from "../Functions/Functions";
import { NeuButton, NeuCard, NeuInput, neumorphicLight } from "@shared";

interface Props {
  isSignUpActive: boolean;
  setIsSignUpActive: (value: boolean) => void;
}

export const SignIn = ({ setIsSignUpActive }: Props) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const navigate = useNavigate();

  const onSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const { error } = await handleSignIn(email, password);
    if (error) {
      setErrorMsg(
        (error as { message?: string })?.message || "Invalid email or password."
      );
    } else {
      navigate("/");
    }
  };

  const onGoogleSignIn = async () => {
    setErrorMsg(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}${import.meta.env.BASE_URL}get-details`,
      },
    });

    if (error) {
      setErrorMsg(error.message);
    }
  };

  return (
    <div className="flex flex-col items-center gap-5 w-full">
      <div className="flex items-center gap-3">
        <NeuCard variant="sm" className="w-10 h-10 p-2 flex items-center justify-center">
          <LogoSVG fillColor={neumorphicLight.primary} />
        </NeuCard>
        <h1 className="text-2xl font-extrabold text-[#0F172A]">ZenTask</h1>
      </div>

      <div className="text-center">
        <h2 className="text-lg font-bold text-[#0F172A]">Welcome Back</h2>
        <p className="text-xs text-[#475569] mt-0.5">
          Sign in to sync your tasks and notes across devices
        </p>
      </div>

      {errorMsg && (
        <div className="w-full rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] text-[#7F1D1D] px-3.5 py-2 text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      <form onSubmit={onSignIn} className="flex flex-col gap-4 w-full">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-[#334155]">Email</label>
          <NeuInput
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-[#334155]">Password</label>
          <NeuInput
            value={password}
            onChangeText={setPassword}
            placeholder="Enter password"
            secureTextEntry
          />
        </div>

        <NeuButton
          type="submit"
          variant="primary"
          size="md"
          className="w-full mt-1"
          label="Sign In"
        />
      </form>

      <div className="w-full flex items-center gap-3 my-1">
        <div className="h-px bg-[#CBD5E1] flex-1" />
        <span className="text-xs font-semibold text-[#475569]">OR</span>
        <div className="h-px bg-[#CBD5E1] flex-1" />
      </div>

      <NeuButton
        variant="neu"
        size="md"
        className="w-full"
        onPress={onGoogleSignIn}
      >
        <IconBrandGoogleFilled size={16} className="text-[#0F172A]" />
        <span>Continue with Google</span>
      </NeuButton>

      <div className="flex items-center justify-center gap-2 text-xs pt-1">
        <span className="text-[#475569] font-medium">New to ZenTask?</span>
        <button
          type="button"
          onClick={() => setIsSignUpActive(true)}
          className="font-bold text-[#0F766E] hover:underline"
        >
          Create an account
        </button>
      </div>
    </div>
  );
};
