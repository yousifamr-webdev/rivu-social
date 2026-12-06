import React, { useContext, useState } from "react";
import { useForm } from "react-hook-form";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { UserContext } from "../../Context/UserContext";
import { api } from "../../utils/api";
import { getApiErrorMessage } from "../../utils/apiError";
import AuthShell from "../Auth/AuthShell";
import Button from "../UI/Button";
import { FieldWrapper, Input } from "../UI/Input";
import Alert from "../UI/Alert";

export default function Login() {
  const navigate = useNavigate();
  const [apiError, setapiError] = useState("");
  const [isLoading, setisLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { setuserLogin } = useContext(UserContext);

  const schema = z.object({
    login: z.string().trim().min(1, "Enter your email or username."),
    password: z.string().min(1, "Enter your password."),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    mode: "onBlur",
    defaultValues: {
      login: "",
      password: "",
    },
    resolver: zodResolver(schema),
  });

  async function handleLogin(values) {
    setisLoading(true);
    setapiError("");
    const identifier = values.login.trim();
    const payload = identifier.includes("@")
      ? { email: identifier, password: values.password }
      : { username: identifier, password: values.password };

    try {
      const res = await api.post("/users/signin", payload);

      if (res.data?.success) {
        const token = res.data.data?.token;
        const userId = res.data.data?.user?._id;
        if (token) {
          localStorage.setItem("userToken", token);
          setuserLogin(token);
        }
        if (userId) {
          localStorage.setItem("userId", userId);
        }
        setisLoading(false);
        navigate("/");
      }
    } catch (err) {
      setisLoading(false);
      setapiError(
        getApiErrorMessage(err, "Incorrect email or password."),
      );
    }
  }

  return (
    <AuthShell
      cardSize="login"
      title="Sign in to Rivu"
      subtitle="Welcome to Rivu. Sign in with your email or username to pick up where you left off."
    >
      <form onSubmit={handleSubmit(handleLogin)} className="space-y-4" noValidate>
        {apiError && <Alert tone="error">{apiError}</Alert>}

        <FieldWrapper
          id="login"
          label="Email or username"
          error={errors.login?.message}
        >
          {(fieldProps) => (
            <Input
              type="text"
              autoComplete="username"
              placeholder="you@example.com or @username"
              error={Boolean(errors.login)}
              {...fieldProps}
              {...register("login")}
            />
          )}
        </FieldWrapper>

        <FieldWrapper
          id="password"
          label="Password"
          error={errors.password?.message}
        >
          {(fieldProps) => (
            <Input
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              error={Boolean(errors.password)}
              rightAdornment={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="rivu-hit-target w-8 h-8 rounded-full inline-flex items-center justify-center cursor-pointer transition-colors hover:bg-[var(--hover)]"
                  style={{ color: "var(--muted)" }}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" strokeWidth={1.75} />
                  ) : (
                    <Eye className="w-4 h-4" strokeWidth={1.75} />
                  )}
                </button>
              }
              {...fieldProps}
              {...register("password")}
            />
          )}
        </FieldWrapper>

        <div className="pt-1">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={isLoading}
            className="w-full"
          >
            {isLoading ? "Signing in…" : "Sign In"}
          </Button>
        </div>

        <p
          className="text-center text-[14px] pt-1"
          style={{ color: "var(--muted)" }}
        >
          New to Rivu?{" "}
          <Link
            to="/register"
            className="font-semibold hover:underline"
            style={{ color: "var(--link)" }}
          >
            Create an account
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
