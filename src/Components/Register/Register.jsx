import React, { useContext, useState } from "react";
import { useForm } from "react-hook-form";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../../utils/api";
import { getApiErrorMessage } from "../../utils/apiError";
import { UserContext } from "../../Context/UserContext";
import AuthShell from "../Auth/AuthShell";

export default function Register() {
  const navigate = useNavigate();
  const { setuserLogin } = useContext(UserContext);
  const [apiError, setapiError] = useState("");
  const [isLoading, setisLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const schema = z
    .object({
      name: z
        .string()
        .trim()
        .min(2, "Name must be at least 2 characters.")
        .max(50, "Name cannot exceed 50 characters."),
      username: z
        .string()
        .trim()
        .regex(/^[a-zA-Z0-9_]*$/, "Use only letters, numbers, and underscores.")
        .optional()
        .or(z.literal("")),
      email: z.email("Enter a valid email address."),
      password: z
        .string()
        .regex(
          /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/,
          "At least 8 characters with uppercase, lowercase, number, and special character (#?!@$%^&*-).",
        ),
      rePassword: z.string(),
      dateOfBirth: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Select a valid birth date.")
        .refine((date) => {
          const userDate = new Date(date);
          const nowDate = new Date();
          nowDate.setHours(0, 0, 0, 0);
          return userDate < nowDate;
        }, "Birth date cannot be in the future."),
      gender: z.enum(["male", "female"], "Select your gender."),
    })
    .refine((object) => object.password === object.rePassword, {
      message: "Passwords do not match.",
      path: ["rePassword"],
    });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: "",
      username: "",
      email: "",
      password: "",
      rePassword: "",
      dateOfBirth: "",
      gender: "",
    },
    resolver: zodResolver(schema),
  });

  async function handleRegister(values) {
    setisLoading(true);
    setapiError("");

    const payload = {
      name: values.name.trim(),
      email: values.email.trim(),
      password: values.password,
      rePassword: values.rePassword,
      dateOfBirth: values.dateOfBirth,
      gender: values.gender,
    };
    if (values.username?.trim()) {
      payload.username = values.username.trim();
    }

    try {
      const res = await api.post("/users/signup", payload);
      if (res.data?.success) {
        const token = res.data.data?.token;
        const userId = res.data.data?.user?._id;
        setisLoading(false);
        if (token) {
          localStorage.setItem("userToken", token);
          if (userId) localStorage.setItem("userId", userId);
          setuserLogin(token);
          toast.success("Welcome to Rivu!");
          navigate("/");
        } else {
          toast.success("Account created! Sign in to continue.");
          navigate("/login");
        }
      }
    } catch (err) {
      setisLoading(false);
      setapiError(getApiErrorMessage(err, "Couldn't create your account. Check your details and try again."));
    }
  }

  return (
    <AuthShell
      title="Create your Rivu account"
      subtitle="Join a calmer social space where every interaction makes a ripple."
    >
      <form onSubmit={handleSubmit(handleRegister)} className="space-y-3.5" noValidate>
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="name"
              className="block text-[13px] font-medium mb-1"
              style={{ color: "var(--text-secondary)" }}
            >
              Full name
            </label>
            <input
              id="name"
              type="text"
              placeholder="Maya Hassan"
              className="rivu-input w-full h-11 px-3.5 text-[15px]"
              style={errors.name ? { borderColor: "var(--color-error)" } : undefined}
              {...register("name")}
            />
            {errors.name && (
              <p className="mt-1 text-[12px]" style={{ color: "var(--color-error)" }}>
                {errors.name.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="username"
              className="block text-[13px] font-medium mb-1"
              style={{ color: "var(--text-secondary)" }}
            >
              Username <span style={{ color: "var(--text-muted)" }}>(optional)</span>
            </label>
            <input
              id="username"
              type="text"
              placeholder="mayahassan"
              className="rivu-input w-full h-11 px-3.5 text-[15px]"
              style={errors.username ? { borderColor: "var(--color-error)" } : undefined}
              {...register("username")}
            />
            {errors.username && (
              <p className="mt-1 text-[12px]" style={{ color: "var(--color-error)" }}>
                {errors.username.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="email"
            className="block text-[13px] font-medium mb-1"
            style={{ color: "var(--text-secondary)" }}
          >
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="maya@example.com"
            className="rivu-input w-full h-11 px-3.5 text-[15px]"
            style={errors.email ? { borderColor: "var(--color-error)" } : undefined}
            {...register("email")}
          />
          {errors.email && (
            <p className="mt-1 text-[12px]" style={{ color: "var(--color-error)" }}>
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="dateOfBirth"
              className="block text-[13px] font-medium mb-1"
              style={{ color: "var(--text-secondary)" }}
            >
              Date of birth
            </label>
            <input
              id="dateOfBirth"
              type="date"
              className="rivu-input w-full h-11 px-3.5 text-[15px]"
              style={errors.dateOfBirth ? { borderColor: "var(--color-error)" } : undefined}
              {...register("dateOfBirth")}
            />
            {errors.dateOfBirth && (
              <p className="mt-1 text-[12px]" style={{ color: "var(--color-error)" }}>
                {errors.dateOfBirth.message}
              </p>
            )}
          </div>

          <div>
            <span
              className="block text-[13px] font-medium mb-1"
              style={{ color: "var(--text-secondary)" }}
            >
              Gender
            </span>
            <div className="grid grid-cols-2 gap-2 h-11">
              {[
                { value: "male", label: "Male" },
                { value: "female", label: "Female" },
              ].map((opt) => (
                <label
                  key={opt.value}
                  className="rivu-input flex items-center justify-center gap-2 text-sm font-medium cursor-pointer"
                >
                  <input
                    type="radio"
                    value={opt.value}
                    className="accent-[#F0544F]"
                    {...register("gender")}
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
            {errors.gender && (
              <p className="mt-1 text-[12px]" style={{ color: "var(--color-error)" }}>
                {errors.gender.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-[13px] font-medium mb-1"
            style={{ color: "var(--text-secondary)" }}
          >
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Min. 8 chars (A-z, 0-9, symbol)"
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
          {errors.password && (
            <p className="mt-1 text-[12px]" style={{ color: "var(--color-error)" }}>
              {errors.password.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="rePassword"
            className="block text-[13px] font-medium mb-1"
            style={{ color: "var(--text-secondary)" }}
          >
            Confirm password
          </label>
          <input
            id="rePassword"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Re-enter your password"
            className="rivu-input w-full h-11 px-3.5 text-[15px]"
            style={errors.rePassword ? { borderColor: "var(--color-error)" } : undefined}
            {...register("rePassword")}
          />
          {errors.rePassword && (
            <p className="mt-1 text-[12px]" style={{ color: "var(--color-error)" }}>
              {errors.rePassword.message}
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
              <span>Creating account…</span>
            </>
          ) : (
            <span>Sign Up</span>
          )}
        </button>

        <p className="text-center text-sm pt-1" style={{ color: "var(--text-muted)" }}>
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold hover:underline"
            style={{ color: "var(--rivu-indigo)" }}
          >
            Sign in
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
