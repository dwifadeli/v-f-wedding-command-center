"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/features/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { Mail, Lock, AlertCircle } from "lucide-react";

const signInSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type SignInForm = z.infer<typeof signInSchema>;

export function LoginForm() {
  const { signIn, isMock } = useAuth();
  const { toast } = useToast();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInForm>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (data: SignInForm) => {
    const { error } = await signIn(data.email, data.password);
    if (error) {
      toast({
        title: "Login failed",
        description: error.message,
      });
    } else {
      toast({
        title: isMock ? "Mock login successful" : "Logged in",
        description: isMock
          ? "Running in mock mode — not production authentication"
          : "Welcome back",
      });
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-bold">Welcome back</CardTitle>
        <CardDescription>
          Sign in to your wedding command center
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 pl-3 border-l-4 border-transparent">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <label className="text-sm font-medium text-muted-foreground">
                Email address
              </label>
            </div>
            <Input
              {...register("email")}
              type="email"
              placeholder="name@example.com"
              className={errors.email ? "border-destructive" : ""}
            />
            {errors.email && (
              <p className="text-sm text-destructive">{errors.email.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2 pl-3 border-l-4 border-transparent">
              <Lock className="h-4 w-4 text-muted-foreground" />
              <label className="text-sm font-medium text-muted-foreground">
                Password
              </label>
            </div>
            <Input
              {...register("password")}
              type="password"
              placeholder="••••••••"
              className={errors.password ? "border-destructive" : ""}
            />
            {errors.password && (
              <p className="text-sm text-destructive">{errors.password.message}</p>
            )}
          </div>
          <Button type="submit" className="w-full">
            Sign in
          </Button>
        </form>
      </CardContent>
      <CardFooter className="flex flex-col space-y-2">
        {isMock && (
          <div className="flex items-center gap-2 text-xs text-warning-foreground bg-warning/10 rounded p-2">
            <AlertCircle className="h-3 w-3" />
            <span>Mock mode — credentials are not validated</span>
          </div>
        )}
        <p className="text-sm text-center text-muted-foreground">
          Don&apos;t have an account? Contact the workspace owner to be invited.
        </p>
      </CardFooter>
    </Card>
  );
}
