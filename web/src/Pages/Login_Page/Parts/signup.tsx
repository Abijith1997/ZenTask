import { useState } from "react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { supabase } from "../../../supabaseClient";
import { IconArrowLeft } from "@tabler/icons-react";
import { Input } from "@/components/ui/input";
import { formSchema } from "./formSchema";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { SignUpFormValues } from "@/Interface/Types";
import { NeuButton } from "@shared";

interface Props {
  isSignUpActive: boolean;
  setIsSignUpActive: (value: boolean) => void;
}

export const SignUp = ({ setIsSignUpActive }: Props) => {
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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
    const { email, password } = values;
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}${import.meta.env.BASE_URL}`,
        },
      });
      if (error) {
        setErrorMsg(error.message);
        return;
      }
      if (data?.user) {
        setStatusMsg("Account created! Check your email to confirm.");
      }
    } catch (error) {
      setErrorMsg((error as Error).message);
    }
  };

  return (
    <div className="flex flex-col gap-5 w-full">
      <div className="flex items-center justify-between">
        <NeuButton
          variant="neu"
          size="sm"
          onPress={() => setIsSignUpActive(false)}
        >
          <IconArrowLeft size={15} />
          <span>Back</span>
        </NeuButton>
        <h2 className="text-lg font-extrabold text-[#0F172A]">
          Create Account
        </h2>
        <div className="w-16" />
      </div>

      {errorMsg && (
        <div className="w-full rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] text-[#7F1D1D] px-3.5 py-2 text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      {statusMsg && (
        <div className="w-full rounded-xl bg-[#CCFBF1] border border-[#5EEAD4] text-[#115E59] px-3.5 py-2 text-xs font-semibold">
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
                <FormLabel className="text-xs font-bold text-[#334155]">
                  Email
                </FormLabel>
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
                <FormLabel className="text-xs font-bold text-[#334155]">
                  Display Name
                </FormLabel>
                <FormControl>
                  <Input type="text" placeholder="How we should call you" {...field} />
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
                <FormLabel className="text-xs font-bold text-[#334155]">
                  Password
                </FormLabel>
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
                <FormLabel className="text-xs font-bold text-[#334155]">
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

          <NeuButton
            type="submit"
            variant="primary"
            size="md"
            className="w-full mt-2"
            label="Create Account"
          />
        </form>
      </Form>
    </div>
  );
};
