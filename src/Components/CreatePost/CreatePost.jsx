import React, { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ImagePlus, Loader2, X } from "lucide-react";
import { api } from "../../utils/api";
import { getApiErrorMessage } from "../../utils/apiError";
import Avatar from "../Common/Avatar";

/**
 * Rivu Post Composer (POST /posts).
 * Supports text, single-image upload with 12px rounded preview, and image removal.
 */
export default function CreatePost() {
  const queryClient = useQueryClient();
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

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
    try {
      const res = await api.post("/posts", postData);
      if (res.data?.success) {
        toast.success("Your post is live.");
        reset();
        clearImage();
        queryClient.invalidateQueries({ queryKey: ["getFeedPosts"] });
        queryClient.invalidateQueries({ queryKey: ["getAllPosts"] });
        queryClient.invalidateQueries({ queryKey: ["getUserPosts"] });
        queryClient.invalidateQueries({ queryKey: ["getSinglePost"] });
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Couldn't publish your post. Check your connection and try again."));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit(handleAddPost)}
      className="rounded-2xl border p-4 sm:p-5 mb-4"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-subtle)",
      }}
    >
      <div className="flex gap-3 items-start">
        <Avatar src={currentUser?.photo} name={currentUser?.name || "You"} size={40} />
        <div className="flex-1 min-w-0">
          <textarea
            rows={2}
            placeholder="Share a thought, moment, or photo…"
            className="w-full resize-none bg-transparent text-[15px] leading-[1.55] focus:outline-none placeholder:text-[var(--text-muted)]"
            style={{ color: "var(--text-primary)" }}
            onInput={(e) => {
              e.target.style.height = "auto";
              e.target.style.height = `${Math.min(e.target.scrollHeight, 240)}px`;
            }}
            {...register("body")}
          />

          {previewUrl && (
            <div
              className="relative mt-3 rounded-xl overflow-hidden border"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <img
                src={previewUrl}
                alt="Selected upload preview"
                className="w-full max-h-80 object-cover block"
              />
              <button
                type="button"
                onClick={clearImage}
                aria-label="Remove selected image"
                className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-black/70 text-white inline-flex items-center justify-center hover:bg-black/85 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div
            className="flex items-center justify-between pt-3 mt-3 border-t"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                id="create-post-image"
              />
              <label
                htmlFor="create-post-image"
                className="inline-flex items-center gap-1.5 px-3 h-[34px] rounded-full text-[13px] font-medium cursor-pointer transition-colors hover:bg-[var(--bg-surface-hover)]"
                style={{ color: "var(--text-muted)" }}
              >
                <ImagePlus className="w-4 h-4" strokeWidth={1.85} />
                <span>Photo</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={!canSubmit}
              className="rivu-btn-primary h-[36px] px-5 inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Posting…</span>
                </>
              ) : (
                <span>Post</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
