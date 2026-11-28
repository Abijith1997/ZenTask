interface Props {
  isSignUpActive: boolean;
  setIsSignUpActive: (value: boolean) => void;
}

export const handleSignUp = ({ isSignUpActive, setIsSignUpActive }: Props) => {
  setIsSignUpActive(!isSignUpActive);
};

export const handleBackClick = ({
  isSignUpActive,
  setIsSignUpActive,
}: Props) => {
  setIsSignUpActive(!isSignUpActive);
};
