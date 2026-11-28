import { ProfilePageProps } from "@/Interface/Types";
import {
  IconCheck,
  IconKey,
  IconLogin,
  IconPencil,
  IconX,
} from "@tabler/icons-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./profile.css";
import { getGeminiApiKey, setGeminiApiKey } from "@/lib/geminiKey";
import { NeuButton, NeuCard, NeuInput } from "@shared";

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

  const handleSaveGeminiKey = () => {
    setGeminiApiKey(apiKeyInput);
    setSavedKeyNotice(true);
    setTimeout(() => setSavedKeyNotice(false), 2000);
  };

  if (!profileOpened) return null;

  return (
    <div className="w-screen h-screen flex items-center justify-center bg-slate-900/35 backdrop-blur-[3px] fixed top-0 left-0 z-200 px-4">
      <NeuCard variant="raised" className="w-full max-w-lg p-6 flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-[#0F172A]">
            Workspace Settings
          </h2>
          <NeuButton
            variant="neu"
            size="sm"
            className="!p-2"
            onPress={() => setProfileOpened(false)}
          >
            <IconX size={16} className="text-[#0F172A]" />
          </NeuButton>
        </div>

        <NeuCard variant="inset" className="p-4 flex flex-col gap-4">
          {user ? (
            <>
              <div className="flex items-center gap-4 pb-3 border-b border-[#CBD5E1]">
                {user?.user_metadata?.avatar_url ? (
                  <img
                    src={user.user_metadata.avatar_url}
                    alt="Avatar"
                    className="w-14 h-14 object-cover rounded-full border border-white"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-[#CCFBF1] text-[#115E59] font-extrabold text-lg flex items-center justify-center border border-white shrink-0">
                    {(
                      user?.user_metadata?.full_name?.[0] ||
                      user?.email?.[0] ||
                      "Z"
                    ).toUpperCase()}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-base font-bold text-[#0F172A] truncate">
                    {user?.user_metadata?.full_name ||
                      user?.email ||
                      "Signed-in User"}
                  </p>
                  <p className="text-xs font-semibold text-[#0F766E]">
                    Cloud sync active
                  </p>
                </div>
                <NeuButton
                  variant="neu"
                  size="sm"
                  onPress={() => setEditing(!editing)}
                >
                  <IconPencil size={15} />
                </NeuButton>
              </div>

              <div className="space-y-3 text-sm">
                <div>
                  <span className="text-xs font-bold text-[#475569]">
                    Display Name
                  </span>
                  {editing ? (
                    <div className="mt-1">
                      <NeuInput
                        value={displayName}
                        onChangeText={setDisplayName}
                      />
                    </div>
                  ) : (
                    <p className="font-semibold text-[#0F172A] break-all">
                      {displayName || "-"}
                    </p>
                  )}
                </div>
                <div>
                  <span className="text-xs font-bold text-[#475569]">Email</span>
                  <p className="font-semibold text-[#0F172A] break-all">
                    {user?.email || "-"}
                  </p>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#CBD5E1]">
              <div>
                <p className="text-sm font-bold text-[#0F172A]">
                  Local Guest Workspace
                </p>
                <p className="text-xs text-[#334155] mt-0.5">
                  Tasks and notes save locally on this device. Sign in anytime
                  to sync across devices.
                </p>
              </div>
              <NeuButton
                variant="primary"
                size="sm"
                className="shrink-0"
                onPress={() => {
                  setProfileOpened(false);
                  navigate("/login");
                }}
              >
                <IconLogin size={15} />
                <span>Sign In</span>
              </NeuButton>
            </div>
          )}

          {/* Gemini API Key Section */}
          <div className="flex flex-col gap-2 pt-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
              <IconKey size={15} className="text-[#4F46E5]" />
              <span>Gemini API Key (AI Task Analysis &amp; Simplification)</span>
            </div>
            <p className="text-xs text-[#334155]">
              Stored locally in your browser to break down and simplify tasks on
              request.
            </p>
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <NeuInput
                  secureTextEntry
                  placeholder="Paste your Gemini API key (AIza...)"
                  value={apiKeyInput}
                  onChangeText={setApiKeyInput}
                />
              </div>
              <NeuButton
                variant="ai"
                size="md"
                className="shrink-0"
                onPress={handleSaveGeminiKey}
              >
                {savedKeyNotice ? (
                  <>
                    <IconCheck size={15} />
                    <span>Saved</span>
                  </>
                ) : (
                  <span>Save</span>
                )}
              </NeuButton>
            </div>
          </div>
        </NeuCard>
      </NeuCard>
    </div>
  );
};
