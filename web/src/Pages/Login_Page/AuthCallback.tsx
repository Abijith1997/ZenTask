import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { authApi } from "@/lib/authApi";
import { SwissButton, SwissCard } from "@shared";

export const AuthCallback = () => {
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const completeOAuth = async () => {
      const hash = window.location.hash.replace(/^#/, "");
      const hashParams = new URLSearchParams(hash);
      const queryParams = new URLSearchParams(window.location.search);

      const accessToken =
        hashParams.get("access_token") || queryParams.get("access_token");
      const refreshToken =
        hashParams.get("refresh_token") ||
        queryParams.get("refresh_token") ||
        undefined;
      const oauthError =
        hashParams.get("error_description") ||
        queryParams.get("error_description");

      if (oauthError) {
        setErrorMsg(oauthError);
        return;
      }

      if (!accessToken) {
        setErrorMsg("No authentication token received from Google sign-in.");
        return;
      }

      try {
        const result = await authApi.verifyGoogleCallback(
          accessToken,
          refreshToken
        );
        localStorage.setItem("zentask_welcome_seen", "true");
        if (!result.hasProfile) {
          navigate("/get-details", { replace: true });
        } else {
          navigate("/", { replace: true });
        }
      } catch (err) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Failed to verify session with backend."
        );
      }
    };

    completeOAuth();
  }, [navigate]);

  return (
    <div className="min-h-screen w-screen flex items-center justify-center bg-[#F5F1E8] text-[#000000] p-6">
      <SwissCard
        variant="overlay"
        backgroundColor="#FFFFFF"
        className="w-full max-w-md p-8 space-y-4"
      >
        <p className="eyebrow !text-xs">Authentication</p>
        {errorMsg ? (
          <>
            <h1 className="text-2xl font-light text-[#000000]">
              Sign-In Error
            </h1>
            <p className="text-sm text-[#4B5563]">{errorMsg}</p>
            <SwissButton
              variant="primary"
              size="md"
              label="Return to Login"
              onPress={() => navigate("/login", { replace: true })}
            />
          </>
        ) : (
          <>
            <h1 className="text-2xl font-light text-[#000000]">
              Completing Sign-In...
            </h1>
            <p className="text-sm text-[#4B5563]">
              Verifying your session with the server.
            </p>
          </>
        )}
      </SwissCard>
    </div>
  );
};
