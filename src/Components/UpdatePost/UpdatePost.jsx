import React, { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { ImagePlus, Trash2, X } from "lucide-react";
import { api } from "../../utils/api";
import { getApiErrorMessage } from "../../utils/apiError";
import Modal from "../Common/Modal";
import Button from "../UI/Button";
import { Textarea } from "../UI/Input";

/**
 * Edit Post modal (PDF p.21):
 * width 460 (edit), textarea, optional image preview with Remove image pill,
 * footer: Replace photo (left) · Cancel (secondary sm) + Save Changes (primary sm) right.
 */
export default function UpdatePost({ post, isOpen, onClose }) {
  const queryClient = useQueryClient();
  const fileInputRef = useRef(null);
  const [newFile, setNewFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [removeExistingImage, setRemoveExistingImage] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const postId = post?.id || post?._id;
  const { register, handleSubmit, reset } = useForm({
    defaultValues: { body: post?.body || "" },
  });

  useEffect(() => {
    if (isOpen) {
      reset({ body: post?.body || "" });
      setNewFile(null);
      setPreviewUrl("");
      setRemoveExistingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }, [isOpen, post, reset]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setNewFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setRemoveExistingImage(false);
  }

  function handleClearImage() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setNewFile(null);
    setPreviewUrl("");
    setRemoveExistingImage(Boolean(post?.image));
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleUpdatePost(values) {
    const trimmedBody = values.body?.trim();
    const hasKeptExistingImage = Boolean(post?.image) && !removeExistingImage;

    if (!trimmedBody && !newFile && !hasKeptExistingImage) {
      toast.error("Post must contain text or an image.");
      return;
    }

    const postData = new FormData();
    if (trimmedBody) {
      postData.append("body", trimmedBody);
    }
    if (newFile) {
      postData.append("image", newFile);
    } else if (removeExistingImage && post?.image) {
      postData.append("removeImage", "true");
    }

    setIsSubmitting(true);
    try {
      const res = await api.put(`/posts/${postId}`, postData);
      if (res.data?.success) {
        toast.success("Post updated.");
        queryClient.invalidateQueries({ queryKey: ["getFeedPosts"] });
        queryClient.invalidateQueries({ queryKey: ["getAllPosts"] });
        queryClient.invalidateQueries({ queryKey: ["getUserPosts"] });
        queryClient.invalidateQueries({ queryKey: ["getSinglePost"] });
        queryClient.invalidateQueries({ queryKey: ["getBookmarks"] });
        onClose?.();
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Couldn't update your post."));
    } finally {
      setIsSubmitting(false);
    }
  }

  const displayedImage = previewUrl || (!removeExistingImage ? post?.image : "");

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Post" size="edit">
      <form onSubmit={handleSubmit(handleUpdatePost)} className="space-y-4">
        <Textarea
          rows={4}
          placeholder="Share a thought, moment, or photo…"
          aria-label="Edit post text"
          className="resize-y"
          {...register("body")}
        />

        {displayedImage && (
          <div
            className="rivu-media-in relative rounded-[var(--r-md)] overflow-hidden border"
            style={{ borderColor: "var(--border)" }}
          >
            <img
              src={displayedImage}
              alt="Post attachment"
              className="w-full max-h-72 object-cover block"
            />
            <button
              type="button"
              onClick={handleClearImage}
              aria-label="Remove image"
              className="rivu-hit-target absolute top-2.5 right-2.5 px-3 h-8 rounded-full text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-opacity hover:opacity-90"
              style={{
                backgroundColor: "rgba(18, 21, 54, 0.72)",
                color: "var(--on-accent)",
              }}
            >
              {newFile ? (
                <X className="w-3.5 h-3.5" strokeWidth={2} />
              ) : (
                <Trash2 className="w-3.5 h-3.5" strokeWidth={1.85} />
              )}
              <span>{newFile ? "Discard" : "Remove image"}</span>
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="sr-only"
              id={`edit-post-file-${postId}`}
            />
            <label
              htmlFor={`edit-post-file-${postId}`}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className="h-[34px] px-4 rounded-full border inline-flex items-center gap-2 text-[14px] font-semibold cursor-pointer transition-colors hover:bg-[var(--hover)]"
              style={{
                borderColor: "var(--border-strong)",
                color: "var(--text)",
              }}
            >
              <ImagePlus className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              <span>{displayedImage ? "Replace photo" : "Add photo"}</span>
            </label>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" loading={isSubmitting}>
              {isSubmitting ? "Saving…" : "Save Changes"}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
