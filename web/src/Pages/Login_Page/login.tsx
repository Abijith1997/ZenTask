import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { IconArrowLeft } from "@tabler/icons-react";
import { SignIn } from "./Parts/sigin";
import { SignUp } from "./Parts/signup";
import { NeuButton, NeuCard, neumorphicLight } from "@shared";

export const Login = () => {
  const [isSignUpActive, setIsSignUpActive] = useState(false);
  const navigate = useNavigate();

  return (
    <div
      className="min-h-screen w-screen flex flex-col justify-center items-center relative p-6"
      style={{
        backgroundColor: neumorphicLight.bg,
        color: neumorphicLight.textPrimary,
      }}
    >
      <div className="fixed top-6 left-6 z-50">
        <NeuButton
          variant="neu"
          size="sm"
          onPress={() => {
            localStorage.setItem("zentask_welcome_seen", "true");
            navigate("/");
          }}
        >
          <IconArrowLeft size={15} />
          <span>Continue without login</span>
        </NeuButton>
      </div>

      <NeuCard
        variant="raised"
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
      </NeuCard>
    </div>
  );
};
