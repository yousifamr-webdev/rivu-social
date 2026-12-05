import React, { useContext, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, Loader2 } from "lucide-react";
import { UserContext } from "../../Context/UserContext";
import { api } from "../../utils/api";
import { getApiErrorMessage } from "../../utils/apiError";

/**
 * Password & Security section (PATCH /users/change-password).
 * Rotates password and updates the stored Bearer token seamlessly.
 */
export default function ChangePasswordModal() {
  const { setuserLogin } = useContext(UserContext);
  const [submitting, setSubmitting] = useState(false);

  const schema = z.object({
    password: z
      .string()
      .min(1, "Enter your current password."),
    newPassword: z
      .string()
      .regex(
        /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/,
        "At least 8 characters with uppercase, lowercase, number, and special character (#?!@$%^&*-).",
      ),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      password: "",
      newPassword: "",
    },
    resolver: zodResolver(schema),
  });

  async function handleChangePassword(values) {
    setSubmitting(true);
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
      toast.error(getApiErrorMessage(err, "Couldn't update your password."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      className="rounded-2xl border p-5 sm:p-6"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-subtle)",
      }}
    >
      <div className="flex items-center gap-2.5 mb-1">
        <KeyRound className="w-5 h-5" style={{ color: "var(--rivu-coral)" }} />
        <h2
          className="font-display font-bold text-lg tracking-[-0.01em]"
          style={{ color: "var(--text-primary)" }}
        >
          Change Password
        </h2>
      </div>
      <p className="text-sm mb-5" style={{ color: "var(--text-muted)" }}>
        Keep your account secure. Your session stays active automatically after updating.
      </p>

      <form onSubmit={handleSubmit(handleChangePassword)} className="space-y-4 max-w-md">
        <div>
          <label
            htmlFor="current-password"
            className="block text-[13px] font-medium mb-1.5"
            style={{ color: "var(--text-secondary)" }}
          >
            Current password
          </label>
          <input
            id="current-password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter current password"
            className="rivu-input w-full h-11 px-3.5 text-[15px]"
            style={errors.password ? { borderColor: "var(--color-error)" } : undefined}
            {...register("password")}
          />
          {errors.password && (
            <p className="mt-1.5 text-[13px]" style={{ color: "var(--color-error)" }}>
              {errors.password.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="new-password"
            className="block text-[13px] font-medium mb-1.5"
            style={{ color: "var(--text-secondary)" }}
          >
            New password
          </label>
          <input
            id="new-password"
            type="password"
            autoComplete="new-password"
            placeholder="Min. 8 chars (A-z, 0-9, symbol)"
            className="rivu-input w-full h-11 px-3.5 text-[15px]"
            style={errors.newPassword ? { borderColor: "var(--color-error)" } : undefined}
            {...register("newPassword")}
          />
          {errors.newPassword && (
            <p className="mt-1.5 text-[13px]" style={{ color: "var(--color-error)" }}>
              {errors.newPassword.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="rivu-btn-primary h-10 px-5 inline-flex items-center gap-2 cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Saving…</span>
            </>
          ) : (
            <span>Save Changes</span>
          )}
        </button>
      </form>
    </section>
  );
}
