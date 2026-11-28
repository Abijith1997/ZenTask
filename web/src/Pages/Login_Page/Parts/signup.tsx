import { useState } from "react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { IconArrowLeft } from "@tabler/icons-react";
import { Input } from "@/components/ui/input";
import { formSchema } from "./formSchema";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { SignUpFormValues } from "@/Interface/Types";
import { authApi } from "@/lib/authApi";
import { useNavigate } from "react-router-dom";
import { SwissButton } from "@shared";

interface Props {
  isSignUpActive: boolean;
  setIsSignUpActive: (value: boolean) => void;
}

export const SignUp = ({ setIsSignUpActive }: Props) => {
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
      displayName: "",
    },
  });

  const onSubmit = async (values: SignUpFormValues) => {
    setErrorMsg(null);
    setStatusMsg(null);
    setSubmitting(true);
    try {
      const result = await authApi.signUp({
        email: values.email,
        password: values.password,
        displayName: values.displayName,
        redirectTo: `${window.location.origin}${import.meta.env.BASE_URL}`,
      });

      if (result.session) {
        navigate("/get-details");
      } else {
        setStatusMsg("Account created. Check your email to confirm.");
      }
    } catch (error) {
      setErrorMsg((error as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-5 w-full">
      <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
        <div>
          <p className="eyebrow !text-xs mb-1">Registration</p>
          <h2 className="text-2xl font-light text-[#000000]">Create Account</h2>
        </div>
        <SwissButton
          variant="outline"
          size="sm"
          onPress={() => setIsSignUpActive(false)}
          ariaLabel="Back to sign in"
        >
          <IconArrowLeft size={14} />
          <span>Back</span>
        </SwissButton>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="w-full border border-[#000000] border-t-2 bg-[#F5F1E8] text-[#000000] px-3.5 py-2.5 text-xs"
        >
          {errorMsg}
        </div>
      )}

      {statusMsg && (
        <div
          role="status"
          className="w-full border border-[#000000] border-t-2 bg-[#F5F1E8] text-[#000000] px-3.5 py-2.5 text-xs"
        >
          {statusMsg}
        </div>
      )}

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col gap-4 w-full"
        >
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem className="w-full">
                <FormLabel className="eyebrow !text-xs">Email</FormLabel>
                <FormControl>
                  <Input type="email" placeholder="you@example.com" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="displayName"
            render={({ field }) => (
              <FormItem className="w-full">
                <FormLabel className="eyebrow !text-xs">Display Name</FormLabel>
                <FormControl>
                  <Input
                    type="text"
                    placeholder="How we should address you"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem className="w-full">
                <FormLabel className="eyebrow !text-xs">Password</FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    placeholder="Create a password"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem className="w-full">
                <FormLabel className="eyebrow !text-xs">
                  Confirm Password
                </FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    placeholder="Repeat password"
                    {...field}
                  />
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
            label={submitting ? "Creating..." : "Create Account"}
          />
        </form>
      </Form>
    </div>
  );
};
