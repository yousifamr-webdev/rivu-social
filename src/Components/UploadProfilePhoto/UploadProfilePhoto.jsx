import React, { useRef, useState } from "react";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Camera, Loader2 } from "lucide-react";
import { api } from "../../utils/api";
import { getApiErrorMessage } from "../../utils/apiError";
import Modal from "../Common/Modal";

/**
 * Profile photo upload trigger + modal (PUT /users/upload-photo).
 * Syncs updated avatar across profile, navbar, and posts.
 */
export default function UploadProfilePhoto({ currentPhoto, currentName }) {
  const queryClient = useQueryClient();
  const fileInputRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [uploading, setUploading] = useState(false);

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function closeModal() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl("");
    if (fileInputRef.current) fileInputRef.current.value = "";
    setIsOpen(false);
  }

  async function handleUploadPhoto(e) {
    e.preventDefault();
    if (!selectedFile) {
      toast.error("Please select a photo first.");
      return;
    }

    const newPhoto = new FormData();
    newPhoto.append("photo", selectedFile);

    setUploading(true);
    try {
      const res = await api.put("/users/upload-photo", newPhoto);
      if (res.data?.success) {
        toast.success("Profile photo updated.");
        queryClient.invalidateQueries({ queryKey: ["getUserData"] });
        queryClient.invalidateQueries({ queryKey: ["getUserPosts"] });
        queryClient.invalidateQueries({ queryKey: ["getFeedPosts"] });
        queryClient.invalidateQueries({ queryKey: ["getAllPosts"] });
        queryClient.invalidateQueries({ queryKey: ["getSinglePost"] });
        closeModal();
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Couldn't upload your photo."));
    } finally {
      setUploading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="rivu-btn-secondary h-[36px] px-4 inline-flex items-center gap-2 text-xs cursor-pointer"
      >
        <Camera className="w-3.5 h-3.5" />
        <span>Change photo</span>
      </button>

      <Modal isOpen={isOpen} onClose={closeModal} title="Change Profile Photo" maxWidth="max-w-md">
        <form onSubmit={handleUploadPhoto} className="space-y-4">
          <div className="flex flex-col items-center gap-3 py-2">
            <img
              src={previewUrl || currentPhoto}
              alt={currentName || "Profile preview"}
              className="w-28 h-28 rounded-full object-cover border"
              style={{ borderColor: "var(--border-subtle)" }}
            />

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
              id="upload-profile-photo-input"
            />
            <label
              htmlFor="upload-profile-photo-input"
              className="rivu-btn-secondary h-[36px] px-4 inline-flex items-center gap-2 text-xs cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{selectedFile ? "Choose another photo" : "Choose photo"}</span>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={closeModal}
              className="rivu-btn-secondary h-10 px-4 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!selectedFile || uploading}
              className="rivu-btn-primary h-10 px-5 inline-flex items-center gap-2 cursor-pointer"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Uploading…</span>
                </>
              ) : (
                <span>Save Photo</span>
              )}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
