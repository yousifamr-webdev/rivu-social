import React from "react";
import "./UpdateComment.module.css";
import axios from "axios";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { getApiErrorMessage } from "../../utils/apiError";

export default function UpdateComment({
  id,
  postId,
  modalId = "editCommentModal",
}) {
  let queryClient = useQueryClient();

  const form = useForm({
    defaultValues: {
      content: "",
    },
  });

  const { register, handleSubmit, reset } = form;

  function handleUpdateComment(value) {
    axios
      .put(
        `https://route-posts.routemisr.com/posts/${postId}/comments/${id}`,
        { content: value.content },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("userToken")}`,
          },
        },
      )
      .then((res) => {
        if (res.data.success) {
          toast.success("Your comment was updated successfully!");
          queryClient.invalidateQueries({ queryKey: ["getUserPosts"] });
          queryClient.invalidateQueries({ queryKey: ["getAllPosts"] });
          queryClient.invalidateQueries({ queryKey: ["getSinglePost"] });
          queryClient.invalidateQueries({ queryKey: ["getPostComments"] });
          reset();
          const modalEl = document.getElementById(modalId);
          if (modalEl) modalEl.checked = false;
        }
      })
      .catch((err) => {
        toast.error(getApiErrorMessage(err, "Could not update comment."));
      });
  }
  return (
    <>
      <form onSubmit={handleSubmit(handleUpdateComment)}>
        <fieldset className="fieldset -mt-2">
          <div className="flex justify-between items-center">
            <legend className="fieldset-legend text-xl">Edit Comment</legend>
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
            placeholder="Add your comment here..."
            rows="3"
            {...register("content")}
          ></textarea>

          <div className="flex justify-end mt-2">
            <button className=" btn btn-neutral rounded ">Submit</button>
          </div>
        </fieldset>
      </form>
    </>
  );
}
