import { useEffect, useRef, useState } from "react";
import { User as UserIcon, Upload } from "lucide-react";
import { Input } from "@/components/ui/input";
import { z } from "zod";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { userSchema } from "@/Pages/Home/MainApp/CreateNew/AddNew/Task/taskSchema";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import type { AuthUser } from "@/Interface/Types";
import { setUser as setReduxUser } from "@/Slices/UserSlice";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/Store";
import { useNavigate } from "react-router-dom";
import { authApi, getStoredUser } from "@/lib/authApi";
import { SwissButton, SwissCard } from "@shared";

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export const GetDetails = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [user, setUser] = useState<AuthUser | null>(() => getStoredUser());
  const [profilePic, setProfilePic] = useState<File | null>(null);
  const [previewURL, setPreviewURL] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const form = useForm<z.infer<typeof userSchema>>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      id: user?.id || "",
      display_name: user?.user_metadata?.full_name || "",
      email: user?.email || "",
      created_at: user?.created_at || new Date().toISOString(),
      first_name: "",
      last_name: "",
      phone: "",
    },
  });

  useEffect(() => {
    authApi
      .getMe()
      .then((res) => {
        setUser(res.user);
        if (res.user.user_metadata?.avatar_url) {
          setPreviewURL(String(res.user.user_metadata.avatar_url));
        }
        form.setValue("id", res.user.id);
        form.setValue("email", res.user.email || "");
        form.setValue(
          "created_at",
          res.user.created_at || new Date().toISOString()
        );
        if (res.user.user_metadata?.full_name) {
          form.setValue(
            "display_name",
            String(res.user.user_metadata.full_name)
          );
        }
      })
      .catch(() => {
        navigate("/login");
      });
  }, [form, navigate]);

  const handleProfilePicUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProfilePic(file);
      setPreviewURL(URL.createObjectURL(file));
    }
  };

  const onSubmit = async (data: z.infer<typeof userSchema>) => {
    setErrorMsg(null);
    setSubmitting(true);
    try {
      let profilePicBase64: string | undefined;
      if (profilePic) {
        profilePicBase64 = await fileToBase64(profilePic);
      }

      const result = await authApi.upsertProfile({
        firstName: data.first_name,
        lastName: data.last_name,
        displayName: data.display_name,
        phone: data.phone,
        profilePicBase64,
        profilePicName: profilePic?.name,
        profilePicMimeType: profilePic?.type,
      });

      dispatch(setReduxUser(result.profile));
      navigate("/");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to save profile."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-screen bg-[#F5F1E8] text-[#000000] flex items-center justify-center p-6">
      <SwissCard
        variant="overlay"
        backgroundColor="#FFFFFF"
        className="w-full max-w-md p-8 space-y-6"
      >
        <div className="border-b border-[#E5E7EB] pb-4">
          <p className="eyebrow !text-xs mb-1">Onboarding</p>
          <h1 className="text-2xl font-light text-[#000000]">
            Complete Your Profile
          </h1>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="w-full border border-[#000000] border-t-2 bg-[#F5F1E8] text-[#000000] px-3.5 py-2.5 text-xs"
          >
            {errorMsg}
          </div>
        )}

        <div className="flex items-center gap-4">
          {previewURL ? (
            <img
              src={previewURL}
              alt="Profile preview"
              className="w-16 h-16 object-cover border border-[#000000]"
            />
          ) : (
            <div className="w-16 h-16 bg-[#F5F1E8] border border-[#000000] flex items-center justify-center">
              <UserIcon size={24} className="text-[#4B5563]" />
            </div>
          )}

          <div>
            <input
              type="file"
              onChange={handleProfilePicUpload}
              accept="image/*"
              ref={fileInputRef}
              className="hidden"
            />
            <SwissButton
              variant="outline"
              size="sm"
              onPress={() => fileInputRef.current?.click()}
            >
              <Upload size={14} />
              <span>Upload Photo</span>
            </SwissButton>
          </div>
        </div>

        <FormProvider {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col gap-4 w-full"
          >
            <FormField
              control={form.control}
              name="first_name"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel className="eyebrow !text-xs">
                    First Name *
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="Enter your first name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="last_name"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel className="eyebrow !text-xs">
                    Last Name *
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="Enter your last name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="display_name"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel className="eyebrow !text-xs">
                    Display Name *
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="How others will see you" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel className="eyebrow !text-xs">Phone</FormLabel>
                  <FormControl>
                    <Input placeholder="+1 (555) 123-4567" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <SwissButton
              type="submit"
              variant="primary"
              size="md"
              disabled={submitting}
              className="w-full mt-2"
              label={submitting ? "Saving..." : "Save Profile"}
            />
          </form>
        </FormProvider>
      </SwissCard>
    </div>
  );
};
