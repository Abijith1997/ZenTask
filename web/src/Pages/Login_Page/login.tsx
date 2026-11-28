import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { IconArrowLeft } from "@tabler/icons-react";
import { SignIn } from "./Parts/sigin";
import { SignUp } from "./Parts/signup";
import { SwissButton, SwissCard } from "@shared";

export const Login = () => {
  const [isSignUpActive, setIsSignUpActive] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen w-screen flex flex-col justify-center items-center relative p-6 bg-[#F5F1E8] text-[#000000]">
      <div className="fixed top-6 left-6 z-50">
        <SwissButton
          variant="outline"
          size="sm"
          onPress={() => {
            localStorage.setItem("zentask_welcome_seen", "true");
            navigate("/");
          }}
        >
          <IconArrowLeft size={14} />
          <span>Continue Without Login</span>
        </SwissButton>
      </div>

      <SwissCard
        variant="overlay"
        backgroundColor="#FFFFFF"
        className="w-full max-w-md p-8 sm:p-10 relative"
      >
        {isSignUpActive ? (
          <SignUp
            isSignUpActive={isSignUpActive}
            setIsSignUpActive={setIsSignUpActive}
          />
        ) : (
          <SignIn
            isSignUpActive={isSignUpActive}
            setIsSignUpActive={setIsSignUpActive}
          />
        )}
      </SwissCard>
    </div>
  );
};
