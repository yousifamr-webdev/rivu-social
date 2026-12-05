import React, { useContext, useState } from "react";
import { useForm } from "react-hook-form";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { UserContext } from "../../Context/UserContext";
import { api } from "../../utils/api";
import { getApiErrorMessage } from "../../utils/apiError";
import AuthShell from "../Auth/AuthShell";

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
    formState: { errors, touchedFields },
  } = useForm({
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
      setapiError(getApiErrorMessage(err, "Couldn't sign you in. Check your credentials and try again."));
    }
  }

  return (
    <AuthShell
      title="Sign in to Rivu"
      subtitle="Welcome to Rivu. Sign in with your email or username to pick up where you left off."
    >
      <form onSubmit={handleSubmit(handleLogin)} className="space-y-4" noValidate>
        {apiError && (
          <div
            role="alert"
            aria-live="polite"
            className="rounded-xl border px-3.5 py-2.5 text-[13px] font-medium"
            style={{
              backgroundColor: "var(--color-error-soft)",
              borderColor: "var(--color-error)",
              color: "var(--color-error)",
            }}
          >
            {apiError}
          </div>
        )}

        <div>
          <label
            htmlFor="login"
            className="block text-[13px] font-medium mb-1.5"
            style={{ color: "var(--text-secondary)" }}
          >
            Email or username
          </label>
          <input
            id="login"
            type="text"
            autoComplete="username"
            placeholder="you@example.com or @username"
            className="rivu-input w-full h-11 px-3.5 text-[15px]"
            style={errors.login ? { borderColor: "var(--color-error)" } : undefined}
            {...register("login")}
          />
          {errors.login && (touchedFields.login || errors.login.message) && (
            <p className="mt-1.5 text-[13px]" style={{ color: "var(--color-error)" }}>
              {errors.login.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-[13px] font-medium mb-1.5"
            style={{ color: "var(--text-secondary)" }}
          >
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              className="rivu-input w-full h-11 pl-3.5 pr-11 text-[15px]"
              style={errors.password ? { borderColor: "var(--color-error)" } : undefined}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full inline-flex items-center justify-center cursor-pointer hover:bg-[var(--bg-surface-hover)]"
              style={{ color: "var(--text-muted)" }}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && (touchedFields.password || errors.password.message) && (
            <p className="mt-1.5 text-[13px]" style={{ color: "var(--color-error)" }}>
              {errors.password.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="rivu-btn-primary w-full h-10 inline-flex items-center justify-center gap-2 cursor-pointer mt-2"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Signing in…</span>
            </>
          ) : (
            <span>Sign In</span>
          )}
        </button>

        <p className="text-center text-sm pt-2" style={{ color: "var(--text-muted)" }}>
          New to Rivu?{" "}
          <Link
            to="/register"
            className="font-semibold hover:underline"
            style={{ color: "var(--rivu-indigo)" }}
          >
            Create an account
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
