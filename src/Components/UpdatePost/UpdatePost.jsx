import React from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { getApiErrorMessage } from "../../utils/apiError";

export default function UpdatePost({ postId, modalId = "editPostModal" }) {
  let queryClient = useQueryClient();

  const form = useForm({
    defaultValues: {
      body: "",
      image: "",
    },
  });

  const { register, handleSubmit, reset } = form;

  async function handleUpdatePost(value) {
    const trimmedBody = value.body?.trim();
    const imageFile = value.image?.[0];
    if (!trimmedBody && !imageFile) {
      toast.error("Please enter updated text or choose a new image.");
      return;
    }

    let postData = new FormData();
    if (trimmedBody) {
      postData.append("body", trimmedBody);
    }
    if (imageFile) {
      postData.append("image", imageFile);
    }

    try {
      let res = await axios.put(
        `https://route-posts.routemisr.com/posts/${postId}`,
        postData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("userToken")}`,
          },
        },
      );

      if (res.data.success) {
        toast.success("Your post was updated successfully!");
        queryClient.invalidateQueries({ queryKey: ["getUserPosts"] });
        queryClient.invalidateQueries({ queryKey: ["getAllPosts"] });
        queryClient.invalidateQueries({ queryKey: ["getSinglePost"] });
        reset();
        const modalEl = document.getElementById(modalId);
        if (modalEl) modalEl.checked = false;
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Update failed."));
    }
  }

  return (
    <form onSubmit={handleSubmit(handleUpdatePost)}>
      <fieldset className="fieldset -mt-2">
        <div className="flex justify-between items-center mb-3">
          <legend className="fieldset-legend text-xl">Edit Post</legend>
          <div>
            <label
              htmlFor={modalId}
              className="hover:text-gray-400 cursor-pointer"
            >
              <i className="fa-solid fa-xmark fa-xl"></i>
            </label>
          </div>
        </div>
        <textarea
          className="textarea textarea-bordered rounded w-full resize-y"
          placeholder="Start Typing..."
          rows="3"
          {...register("body")}
        ></textarea>
        <div className="flex justify-between mt-2">
          <input
            type="file"
            className="file-input file-input-ghost"
            {...register("image")}
          />

          <button type="submit" className="btn btn-neutral ">
            Submit
          </button>
        </div>
      </fieldset>
    </form>
  );
}
