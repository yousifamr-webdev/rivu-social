import React, { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ImagePlus, X } from "lucide-react";
import { api } from "../../utils/api";
import { getApiErrorMessage } from "../../utils/apiError";
import Avatar from "../Common/Avatar";
import Button from "../UI/Button";
import Alert from "../UI/Alert";

/**
 * Rivu Post Composer (POST /posts, PDF p.17 & p.33):
 * - Card padding 16px 20px, focus-within border --focus + 3px halo
 * - 40px avatar, borderless auto-grow textarea (min 48px, 15px)
 * - Image preview (12px radius, 30px top-right remove circle)
 * - Divider + Photo (ghost sm, label hidden < 360px) left, Post (primary sm) right
 */
export default function CreatePost() {
  const queryClient = useQueryClient();
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const { data: currentUser } = useQuery({
    queryKey: ["getUserData"],
    queryFn: () => api.get("/users/profile-data"),
    select: (res) => res?.data?.data?.user,
    enabled: Boolean(localStorage.getItem("userToken")),
  });

  const { register, handleSubmit, watch, reset } = useForm({
    defaultValues: { body: "" },
  });

  const bodyValue = watch("body");
  const canSubmit = Boolean(bodyValue?.trim() || selectedFile) && !isSubmitting;

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setSubmitError("");
  }

  function clearImage() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleAddPost(values) {
    const trimmedBody = values.body?.trim();
    if (!trimmedBody && !selectedFile) {
      toast.error("Write something or choose a photo to post.");
      return;
    }

    const postData = new FormData();
    if (trimmedBody) postData.append("body", trimmedBody);
    if (selectedFile) postData.append("image", selectedFile);

    setIsSubmitting(true);
    setSubmitError("");
    try {
      const res = await api.post("/posts", postData);
      if (res.data?.success) {
        toast.success("Post published.");
        reset();
        clearImage();
        queryClient.invalidateQueries({ queryKey: ["getFeedPosts"] });
        queryClient.invalidateQueries({ queryKey: ["getAllPosts"] });
        queryClient.invalidateQueries({ queryKey: ["getUserPosts"] });
        queryClient.invalidateQueries({ queryKey: ["getSinglePost"] });
      }
    } catch (err) {
      setSubmitError(
        getApiErrorMessage(
          err,
          "Couldn’t publish your post. Check your connection and try again.",
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit(handleAddPost)}
      className="rivu-field-focus-within rounded-[var(--r-lg)] border py-4 px-5 transition-[border-color,box-shadow] duration-[100ms]"
      style={{
        backgroundColor: "var(--surface)",
        borderColor: "var(--border)",
      }}
    >
      <div className="flex gap-3 items-start">
        <Avatar
          src={currentUser?.photo}
          name={currentUser?.name || "You"}
          userId={currentUser?._id}
          size={40}
        />

        <div className="flex-1 min-w-0">
          <textarea
            rows={2}
            readOnly={isSubmitting}
            placeholder="Share a thought, moment, or photo…"
            aria-label="Post content"
            className="w-full min-h-[48px] resize-none bg-transparent border-0 text-[15px] leading-[1.55] focus:outline-none placeholder:text-[var(--faint)]"
            style={{ color: "var(--text)" }}
            onInput={(e) => {
              e.target.style.height = "auto";
              e.target.style.height = `${Math.min(e.target.scrollHeight, 240)}px`;
              if (submitError) setSubmitError("");
            }}
            {...register("body")}
          />

          {previewUrl && (
            <div
              className="rivu-media-in relative mt-3 rounded-[var(--r-md)] overflow-hidden border"
              style={{ borderColor: "var(--border)" }}
            >
              <img
                src={previewUrl}
                alt="Selected upload preview"
                className="w-full max-h-80 object-cover block"
              />
              <button
                type="button"
                disabled={isSubmitting}
                onClick={clearImage}
                aria-label="Remove selected image"
                className="rivu-hit-target absolute top-2 right-2 w-[30px] h-[30px] rounded-full inline-flex items-center justify-center cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-50"
                style={{
                  backgroundColor: "rgba(18, 21, 54, 0.72)",
                  color: "var(--on-accent)",
                }}
              >
                <X className="w-4 h-4" strokeWidth={2} />
              </button>
            </div>
          )}

          {submitError && (
            <div className="rivu-expand-in mt-3">
              <Alert tone="error">{submitError}</Alert>
            </div>
          )}

          <div
            className="flex items-center justify-between pt-3 mt-3 border-t"
            style={{ borderColor: "var(--border)" }}
          >
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                disabled={isSubmitting}
                onChange={handleFileChange}
                className="sr-only"
                id="create-post-image"
              />
              <label
                htmlFor="create-post-image"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                aria-label="Attach photo"
                className={`rivu-hit-target h-[34px] px-3 min-[360px]:px-4 rounded-full inline-flex items-center gap-2 text-[14px] font-semibold cursor-pointer transition-colors duration-[120ms] hover:bg-[var(--hover)] hover:text-[var(--text)] ${
                  isSubmitting ? "pointer-events-none opacity-45" : ""
                }`}
                style={{ color: "var(--muted)" }}
              >
                <ImagePlus className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                <span className="hidden min-[360px]:inline">Photo</span>
              </label>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={isSubmitting}
              disabled={!canSubmit}
            >
              {isSubmitting ? "Posting…" : "Post"}
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}
