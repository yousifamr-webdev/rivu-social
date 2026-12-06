import React, { useContext, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { UserContext } from "../../Context/UserContext";
import { api } from "../../utils/api";
import { getApiErrorMessage } from "../../utils/apiError";
import Button from "../UI/Button";
import Alert from "../UI/Alert";
import { FieldWrapper, Input } from "../UI/Input";

/**
 * Password & Security section (PATCH /users/change-password, PDF p.28).
 * Rotates password and updates the stored Bearer token seamlessly.
 */
export default function ChangePasswordModal() {
  const { setuserLogin } = useContext(UserContext);
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const schema = z.object({
    password: z.string().min(1, "Enter your current password."),
    newPassword: z
      .string()
      .regex(
        /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/,
        "At least 8 characters with uppercase, lowercase, number, and special character.",
      ),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    mode: "onBlur",
    defaultValues: {
      password: "",
      newPassword: "",
    },
    resolver: zodResolver(schema),
  });

  async function handleChangePassword(values) {
    setSubmitting(true);
    setApiError("");
    try {
      const res = await api.patch("/users/change-password", values);
      if (res.data?.success) {
        const newToken = res.data.data?.token || res.data.token;
        if (newToken) {
          localStorage.setItem("userToken", newToken);
          setuserLogin(newToken);
        }
        toast.success("Password updated.");
        reset();
      }
    } catch (err) {
      setApiError(
        getApiErrorMessage(err, "Couldn’t update your password."),
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      className="rounded-[var(--r-lg)] border p-5 sm:p-6"
      style={{
        backgroundColor: "var(--surface)",
        borderColor: "var(--border)",
      }}
    >
      <h2
        className="font-display font-bold text-[17px] leading-[1.3] tracking-[-0.01em]"
        style={{ color: "var(--ink)" }}
      >
        Change Password
      </h2>
      <p
        className="text-[14px] leading-[1.5] mt-1 mb-5"
        style={{ color: "var(--muted)" }}
      >
        Keep your account secure. Your session stays active automatically after updating.
      </p>

      <form
        onSubmit={handleSubmit(handleChangePassword)}
        className="space-y-4 max-w-md"
        noValidate
      >
        {apiError && <Alert tone="error">{apiError}</Alert>}

        <FieldWrapper
          id="current-password"
          label="Current password"
          error={errors.password?.message}
        >
          {(fieldProps) => (
            <Input
              type={showCurrent ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter current password"
              error={Boolean(errors.password)}
              rightAdornment={
                <button
                  type="button"
                  onClick={() => setShowCurrent((prev) => !prev)}
                  aria-label={showCurrent ? "Hide password" : "Show password"}
                  className="rivu-hit-target w-8 h-8 rounded-full inline-flex items-center justify-center cursor-pointer transition-colors hover:bg-[var(--hover)]"
                  style={{ color: "var(--muted)" }}
                >
                  {showCurrent ? (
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
          id="new-password"
          label="New password"
          error={errors.newPassword?.message}
        >
          {(fieldProps) => (
            <Input
              type={showNew ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Min. 8 chars (A-z, 0-9, symbol)"
              error={Boolean(errors.newPassword)}
              rightAdornment={
                <button
                  type="button"
                  onClick={() => setShowNew((prev) => !prev)}
                  aria-label={showNew ? "Hide password" : "Show password"}
                  className="rivu-hit-target w-8 h-8 rounded-full inline-flex items-center justify-center cursor-pointer transition-colors hover:bg-[var(--hover)]"
                  style={{ color: "var(--muted)" }}
                >
                  {showNew ? (
                    <EyeOff className="w-4 h-4" strokeWidth={1.75} />
                  ) : (
                    <Eye className="w-4 h-4" strokeWidth={1.75} />
                  )}
                </button>
              }
              {...fieldProps}
              {...register("newPassword")}
            />
          )}
        </FieldWrapper>

        <div className="pt-1">
          <Button type="submit" variant="primary" size="md" loading={submitting}>
            {submitting ? "Saving…" : "Save Changes"}
          </Button>
        </div>
      </form>
    </section>
  );
}
