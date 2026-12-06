import React, { useRef, useState } from "react";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Camera } from "lucide-react";
import { api } from "../../utils/api";
import { getApiErrorMessage } from "../../utils/apiError";
import Modal from "../Common/Modal";
import Avatar from "../Common/Avatar";
import Button from "../UI/Button";

/**
 * Profile photo upload trigger + modal (PUT /users/upload-photo, PDF p.21 & p.28).
 */
export default function UploadProfilePhoto({ currentPhoto, currentName, userId }) {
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
      <Button
        variant="secondary"
        size="sm"
        onClick={() => setIsOpen(true)}
        icon={<Camera className="w-4 h-4 shrink-0" strokeWidth={1.75} />}
      >
        <span>Change photo</span>
      </Button>

      <Modal isOpen={isOpen} onClose={closeModal} title="Change Profile Photo" size="edit">
        <form onSubmit={handleUploadPhoto} className="space-y-4">
          <div className="flex flex-col items-center gap-3.5 py-2">
            <Avatar
              src={previewUrl || currentPhoto}
              name={currentName}
              userId={userId}
              size={88}
            />

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="sr-only"
              id="upload-profile-photo-input"
            />
            <label
              htmlFor="upload-profile-photo-input"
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
              <Camera className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              <span>{selectedFile ? "Choose another photo" : "Choose photo"}</span>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" size="sm" onClick={closeModal}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={uploading}
              disabled={!selectedFile}
            >
              {uploading ? "Uploading…" : "Save Photo"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
