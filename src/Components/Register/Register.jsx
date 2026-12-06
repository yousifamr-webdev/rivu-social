import React, { useContext, useState } from "react";
import { useForm } from "react-hook-form";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../../utils/api";
import { getApiErrorMessage } from "../../utils/apiError";
import { UserContext } from "../../Context/UserContext";
import AuthShell from "../Auth/AuthShell";
import Button from "../UI/Button";
import Alert from "../UI/Alert";
import { FieldWrapper, Input, RadioPills } from "../UI/Input";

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
          "At least 8 characters with uppercase, lowercase, number, and special character.",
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
    mode: "onBlur",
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
      setapiError(
        getApiErrorMessage(
          err,
          "Couldn't create your account. Check your details and try again.",
        ),
      );
    }
  }

  return (
    <AuthShell
      cardSize="register"
      title="Create your Rivu account"
      subtitle="Join a calmer social space where every interaction makes a ripple."
    >
      <form onSubmit={handleSubmit(handleRegister)} className="space-y-4" noValidate>
        {apiError && <Alert tone="error">{apiError}</Alert>}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FieldWrapper id="name" label="Full name" error={errors.name?.message}>
            {(fieldProps) => (
              <Input
                type="text"
                placeholder="Maya Hassan"
                error={Boolean(errors.name)}
                {...fieldProps}
                {...register("name")}
              />
            )}
          </FieldWrapper>

          <FieldWrapper
            id="username"
            label="Username"
            optional
            error={errors.username?.message}
          >
            {(fieldProps) => (
              <Input
                type="text"
                placeholder="mayahassan"
                error={Boolean(errors.username)}
                {...fieldProps}
                {...register("username")}
              />
            )}
          </FieldWrapper>
        </div>

        <FieldWrapper id="email" label="Email" error={errors.email?.message}>
          {(fieldProps) => (
            <Input
              type="email"
              autoComplete="email"
              placeholder="maya@example.com"
              error={Boolean(errors.email)}
              {...fieldProps}
              {...register("email")}
            />
          )}
        </FieldWrapper>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FieldWrapper
            id="dateOfBirth"
            label="Date of birth"
            error={errors.dateOfBirth?.message}
          >
            {(fieldProps) => (
              <Input
                type="date"
                error={Boolean(errors.dateOfBirth)}
                {...fieldProps}
                {...register("dateOfBirth")}
              />
            )}
          </FieldWrapper>

          <FieldWrapper label="Gender" error={errors.gender?.message}>
            {() => (
              <RadioPills
                name="gender"
                error={Boolean(errors.gender)}
                options={[
                  { value: "male", label: "Male" },
                  { value: "female", label: "Female" },
                ]}
                registerProps={() => register("gender")}
              />
            )}
          </FieldWrapper>
        </div>

        <FieldWrapper
          id="password"
          label="Password"
          error={errors.password?.message}
        >
          {(fieldProps) => (
            <Input
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Min. 8 chars (A-z, 0-9, symbol)"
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

        <FieldWrapper
          id="rePassword"
          label="Confirm password"
          error={errors.rePassword?.message}
        >
          {(fieldProps) => (
            <Input
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Re-enter your password"
              error={Boolean(errors.rePassword)}
              {...fieldProps}
              {...register("rePassword")}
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
            {isLoading ? "Creating account…" : "Sign Up"}
          </Button>
        </div>

        <p
          className="text-center text-[14px] pt-1"
          style={{ color: "var(--muted)" }}
        >
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold hover:underline"
            style={{ color: "var(--link)" }}
          >
            Sign in
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
