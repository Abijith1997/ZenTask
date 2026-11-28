import { ProfilePageProps } from "@/Interface/Types";
import {
  IconCheck,
  IconKey,
  IconLogin,
  IconLogout,
  IconPencil,
  IconSparkles,
  IconX,
} from "@tabler/icons-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./profile.css";
import { authApi, getAccessToken } from "@/lib/authApi";
import { getGeminiApiKey, setGeminiApiKey } from "@/lib/geminiKey";
import { SwissBadge, SwissButton, SwissCard, SwissInput } from "@shared";

export const ProfileView = ({
  user,
  profileOpened,
  setProfileOpened,
}: ProfilePageProps) => {
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState(
    user?.user_metadata?.full_name || user?.email || ""
  );
  const [apiKeyInput, setApiKeyInput] = useState(() => getGeminiApiKey());
  const [savedKeyNotice, setSavedKeyNotice] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (profileOpened) {
      document.body.style.overflow = "hidden";
      setApiKeyInput(getGeminiApiKey());
      setDisplayName(user?.user_metadata?.full_name || user?.email || "");
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [profileOpened, user]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && profileOpened) {
        setProfileOpened(false);
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [profileOpened, setProfileOpened]);

  const handleSaveGeminiKey = () => {
    setGeminiApiKey(apiKeyInput);
    setSavedKeyNotice(true);
    setTimeout(() => setSavedKeyNotice(false), 2000);
  };

  const handleLogOut = async () => {
    await authApi.signOut();
    setProfileOpened(false);
    navigate("/");
  };

  if (!profileOpened) return null;

  const isCloudUser = Boolean(user && !user.is_anonymous);
  const assignedToken = getAccessToken();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Settings"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          setProfileOpened(false);
        }
      }}
      className="w-screen h-screen flex items-center justify-center bg-black/50 fixed top-0 left-0 z-200 px-4"
    >
      <SwissCard
        variant="overlay"
        backgroundColor="#FFFFFF"
        className="w-full max-w-lg p-6 sm:p-8 flex flex-col gap-6 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
          <div>
            <p className="eyebrow !text-xs mb-1">Workspace</p>
            <h2 className="text-2xl font-light text-[#000000]">Settings</h2>
          </div>
          <SwissButton
            variant="outline"
            size="icon"
            ariaLabel="Close settings"
            onPress={() => setProfileOpened(false)}
          >
            <IconX size={18} stroke={2} />
          </SwissButton>
        </div>

        <div className="flex flex-col gap-6">
          {/* 1. Profile & Account Section */}
          {isCloudUser ? (
            <section className="space-y-4">
              <p className="eyebrow !text-xs !text-[#000000]">
                Profile &amp; Account
              </p>
              <div className="flex items-center gap-4 pb-4 border-b border-[#E5E7EB]">
                {user?.user_metadata?.avatar_url ? (
                  <img
                    src={user.user_metadata.avatar_url}
                    alt="Avatar"
                    className="w-12 h-12 object-cover border border-[#000000]"
                  />
                ) : (
                  <div className="w-12 h-12 bg-[#F5F1E8] border border-[#000000] text-[#000000] font-medium text-base flex items-center justify-center shrink-0">
                    {(
                      user?.user_metadata?.full_name?.[0] ||
                      user?.email?.[0] ||
                      "U"
                    ).toUpperCase()}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-base font-medium text-[#000000] truncate">
                    {user?.user_metadata?.full_name ||
                      user?.email ||
                      "Signed-in User"}
                  </p>
                  <p className="eyebrow !text-[11px]">Cloud Sync Active</p>
                </div>
                <SwissButton
                  variant="outline"
                  size="icon"
                  ariaLabel="Edit display name"
                  onPress={() => setEditing(!editing)}
                >
                  <IconPencil size={15} />
                </SwissButton>
              </div>

              <div className="space-y-3 text-sm">
                <div>
                  <span className="eyebrow !text-[11px] block">
                    Display Name
                  </span>
                  {editing ? (
                    <div className="mt-1.5">
                      <SwissInput
                        ariaLabel="Display Name"
                        value={displayName}
                        onChangeText={setDisplayName}
                      />
                    </div>
                  ) : (
                    <p className="text-[#000000] mt-0.5 break-all">
                      {displayName || "-"}
                    </p>
                  )}
                </div>
                <div>
                  <span className="eyebrow !text-[11px] block">Email</span>
                  <p className="text-[#000000] mt-0.5 break-all">
                    {user?.email || "-"}
                  </p>
                </div>
              </div>

              <div className="pt-1">
                <SwissButton
                  variant="outline"
                  size="sm"
                  onPress={handleLogOut}
                >
                  <IconLogout size={14} />
                  <span>Log Out</span>
                </SwissButton>
              </div>
            </section>
          ) : (
            <section className="band p-4 flex flex-col gap-3 border-t-2 border-[#000000]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium uppercase tracking-[0.08em] text-[#000000]">
                  Profile · Anonymous Session
                </p>
                <SwissBadge
                  tone="solid"
                  label={assignedToken ? "Token Active · Device Only" : "Local"}
                />
              </div>
              <p className="text-xs text-[#4B5563] leading-relaxed">
                Signed in locally with browser token{" "}
                <code className="text-[#000000]">
                  {user?.id ? `${user.id.slice(0, 8)}...` : "active"}
                </code>
                . Tasks and notes stay in this browser&apos;s cache and cookies.
                Sign in with Email or Google to sync across devices.
              </p>
              <div className="pt-1">
                <SwissButton
                  variant="primary"
                  size="sm"
                  onPress={() => {
                    setProfileOpened(false);
                    navigate("/login");
                  }}
                >
                  <IconLogin size={14} />
                  <span>Sign In to Enable Device Sync</span>
                </SwissButton>
              </div>
            </section>
          )}

          {/* 2. Gemini API Key Section */}
          <section className="pt-5 border-t border-[#E5E7EB] flex flex-col gap-2.5">
            <div className="flex items-center gap-2 eyebrow !text-xs !text-[#000000]">
              <IconKey size={14} aria-hidden="true" />
              <span>AI Configuration · Gemini API Key</span>
            </div>
            <p className="text-xs text-[#4B5563]">
              Stored locally in your browser to analyze and simplify tasks on
              request.
            </p>
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <SwissInput
                  secureTextEntry
                  ariaLabel="Gemini API Key"
                  placeholder="Paste your Gemini API key (AIza...)"
                  value={apiKeyInput}
                  onChangeText={setApiKeyInput}
                />
              </div>
              <SwissButton
                variant="primary"
                size="md"
                className="shrink-0 h-10"
                onPress={handleSaveGeminiKey}
              >
                {savedKeyNotice ? (
                  <>
                    <IconCheck size={14} />
                    <span>Saved</span>
                  </>
                ) : (
                  <span>Save</span>
                )}
              </SwissButton>
            </div>
          </section>

          {/* 3. General / Onboarding Section */}
          <section className="pt-5 border-t border-[#E5E7EB] flex items-center justify-between gap-4">
            <div>
              <p className="eyebrow !text-xs !text-[#000000]">Application</p>
              <p className="text-xs text-[#4B5563] mt-0.5">
                Revisit the ZenTask introduction and live AI overview.
              </p>
            </div>
            <SwissButton
              variant="outline"
              size="sm"
              className="shrink-0"
              onPress={() => {
                setProfileOpened(false);
                navigate("/welcome");
              }}
            >
              <IconSparkles size={14} />
              <span>Welcome Tour</span>
            </SwissButton>
          </section>
        </div>
      </SwissCard>
    </div>
  );
};
