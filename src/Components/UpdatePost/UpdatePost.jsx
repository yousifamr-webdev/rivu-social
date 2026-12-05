import React, { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { ImagePlus, Loader2, Trash2, X } from "lucide-react";
import { api } from "../../utils/api";
import { getApiErrorMessage } from "../../utils/apiError";
import Modal from "../Common/Modal";

/**
 * Modal editor for updating a post's body, replacing its image,
 * or explicitly removing the existing image (removeImage: "true").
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
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Post">
      <form onSubmit={handleSubmit(handleUpdatePost)} className="space-y-4">
        <textarea
          rows={4}
          placeholder="Share a thought, moment, or photo…"
          className="rivu-input w-full p-3.5 text-[15px] leading-[1.55] resize-y"
          {...register("body")}
        />

        {displayedImage && (
          <div
            className="relative rounded-xl overflow-hidden border"
            style={{ borderColor: "var(--border-subtle)" }}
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
              className="absolute top-2.5 right-2.5 px-3 h-8 rounded-full bg-black/75 text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-black/90 cursor-pointer"
            >
              {newFile ? <X className="w-3.5 h-3.5" /> : <Trash2 className="w-3.5 h-3.5" />}
              <span>{newFile ? "Discard" : "Remove image"}</span>
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
              id={`edit-post-file-${postId}`}
            />
            <label
              htmlFor={`edit-post-file-${postId}`}
              className="rivu-btn-secondary h-[36px] px-4 inline-flex items-center gap-2 cursor-pointer"
            >
              <ImagePlus className="w-4 h-4" />
              <span>{displayedImage ? "Replace photo" : "Add photo"}</span>
            </label>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rivu-btn-secondary h-10 px-4 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rivu-btn-primary h-10 px-5 inline-flex items-center gap-2 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving…</span>
                </>
              ) : (
                <span>Save Changes</span>
              )}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
