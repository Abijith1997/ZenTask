import { AuthUser } from "@/Interface/Types";
import {
  IconCheck,
  IconKey,
  IconLogin,
  IconLogout,
  IconPencil,
  IconSparkles,
} from "@tabler/icons-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { authApi, getAccessToken } from "@/lib/authApi";
import { getGeminiApiKey, setGeminiApiKey } from "@/lib/geminiKey";
import { SwissBadge, SwissButton, SwissCard, SwissInput } from "@shared";

interface SettingsPageProps {
  user: AuthUser | null;
}

export const Settings = ({ user }: SettingsPageProps) => {
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState(
    user?.user_metadata?.full_name || user?.email || ""
  );
  const [apiKeyInput, setApiKeyInput] = useState(() => getGeminiApiKey());
  const [savedKeyNotice, setSavedKeyNotice] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setApiKeyInput(getGeminiApiKey());
    setDisplayName(user?.user_metadata?.full_name || user?.email || "");
  }, [user]);

  const handleSaveGeminiKey = () => {
    setGeminiApiKey(apiKeyInput);
    setSavedKeyNotice(true);
    setTimeout(() => setSavedKeyNotice(false), 2000);
  };

  const handleLogOut = async () => {
    await authApi.signOut();
    navigate("/");
  };

  const isCloudUser = Boolean(user && !user.is_anonymous);
  const assignedToken = getAccessToken();

  return (
    <div className="settings-page flex-1 min-w-0 w-full p-4 sm:p-10 text-[#000000]">
      <div className="w-full max-w-4xl space-y-10">
        {/* Page Header */}
        <div className="border-b border-[#E5E7EB] pb-6">
          <p className="eyebrow !text-xs mb-2">Workspace Preferences</p>
          <h1 className="text-3xl sm:text-5xl font-light tracking-[-0.01em] text-[#000000]">
            Settings
          </h1>
        </div>

        {/* 1. Profile & Account Section */}
        <section aria-labelledby="settings-profile-heading">
          <SwissCard variant="rule" className="pt-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2
                id="settings-profile-heading"
                className="text-xl font-light text-[#000000]"
              >
                Profile &amp; Account
              </h2>
              <SwissBadge
                tone={isCloudUser ? "solid" : "paper"}
                label={
                  isCloudUser
                    ? "Cloud Sync Active"
                    : assignedToken
                    ? "Anonymous Token · Device Only"
                    : "Local Session"
                }
              />
            </div>

            {isCloudUser ? (
              <div className="space-y-5">
                <div className="flex items-center gap-4 pb-5 border-b border-[#E5E7EB]">
                  {user?.user_metadata?.avatar_url ? (
                    <img
                      src={user.user_metadata.avatar_url}
                      alt="Avatar"
                      className="w-14 h-14 object-cover border border-[#000000]"
                    />
                  ) : (
                    <div className="w-14 h-14 bg-[#F5F1E8] border border-[#000000] text-[#000000] font-medium text-lg flex items-center justify-center shrink-0">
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
                    <p className="text-xs text-[#4B5563] mt-0.5 truncate">
                      {user?.email || "-"}
                    </p>
                  </div>
                  <SwissButton
                    variant="outline"
                    size="icon"
                    ariaLabel="Edit display name"
                    onPress={() => setEditing(!editing)}
                  >
                    <IconPencil size={16} />
                  </SwissButton>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                  <div>
                    <span className="eyebrow !text-[11px] block">
                      Display Name
                    </span>
                    {editing ? (
                      <div className="mt-2">
                        <SwissInput
                          ariaLabel="Display Name"
                          value={displayName}
                          onChangeText={setDisplayName}
                        />
                      </div>
                    ) : (
                      <p className="text-[#000000] mt-1 break-all">
                        {displayName || "-"}
                      </p>
                    )}
                  </div>
                  <div>
                    <span className="eyebrow !text-[11px] block">Email</span>
                    <p className="text-[#000000] mt-1 break-all">
                      {user?.email || "-"}
                    </p>
                  </div>
                </div>

                <div className="pt-2">
                  <SwissButton
                    variant="outline"
                    size="sm"
                    onPress={handleLogOut}
                  >
                    <IconLogout size={15} />
                    <span>Log Out</span>
                  </SwissButton>
                </div>
              </div>
            ) : (
              <div className="band p-5 sm:p-6 flex flex-col gap-4 border border-[#E5E7EB]">
                <p className="text-sm text-[#4B5563] leading-relaxed">
                  You are working in an anonymous session with browser token{" "}
                  <code className="text-[#000000] font-mono">
                    {user?.id ? `${user.id.slice(0, 8)}...` : "active"}
                  </code>
                  . All tasks and notes work like a signed-in account on this
                  device via browser cache and cookies, without syncing across
                  other devices.
                </p>
                <div>
                  <SwissButton
                    variant="primary"
                    size="sm"
                    onPress={() => navigate("/login")}
                  >
                    <IconLogin size={15} />
                    <span>Sign In to Enable Device Sync</span>
                  </SwissButton>
                </div>
              </div>
            )}
          </SwissCard>
        </section>

        {/* 2. AI Configuration Section */}
        <section
          aria-labelledby="settings-ai-heading"
          className="border-t border-[#E5E7EB] pt-10"
        >
          <SwissCard variant="rule" className="pt-6 space-y-4">
            <div className="flex items-center gap-2">
              <IconKey size={18} className="text-[#000000]" aria-hidden="true" />
              <h2
                id="settings-ai-heading"
                className="text-xl font-light text-[#000000]"
              >
                AI Configuration · Gemini API Key
              </h2>
            </div>
            <p className="text-sm text-[#4B5563]">
              Stored locally in your browser to analyze priorities and simplify
              your task list on demand.
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 max-w-xl">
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
                    <IconCheck size={15} />
                    <span>Saved</span>
                  </>
                ) : (
                  <span>Save Key</span>
                )}
              </SwissButton>
            </div>
          </SwissCard>
        </section>

        {/* 3. Application Section */}
        <section
          aria-labelledby="settings-app-heading"
          className="border-t border-[#E5E7EB] pt-10"
        >
          <SwissCard
            variant="rule"
            className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div>
              <h2
                id="settings-app-heading"
                className="text-xl font-light text-[#000000]"
              >
                Application
              </h2>
              <p className="text-sm text-[#4B5563] mt-1">
                Revisit the ZenTask introduction and interactive AI overview.
              </p>
            </div>
            <SwissButton
              variant="outline"
              size="sm"
              className="shrink-0 self-start sm:self-center"
              onPress={() => navigate("/welcome")}
            >
              <IconSparkles size={15} />
              <span>Welcome Tour</span>
            </SwissButton>
          </SwissCard>
        </section>
      </div>
    </div>
  );
};
