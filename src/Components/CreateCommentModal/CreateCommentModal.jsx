import React from "react";
import "./CreateCommentModal.module.css";
import { useForm } from "react-hook-form";
import axios from "axios";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { getApiErrorMessage } from "../../utils/apiError";

export default function CreateCommentModal({ postId }) {
  let queryClient = useQueryClient();
  const modalId = `addCommentModal-${postId}`;

  const form = useForm({
    defaultValues: {
      content: "",
    },
  });

  const { register, handleSubmit, reset } = form;

  async function addComment(value) {
    try {
      let res = await axios.post(
        `https://route-posts.routemisr.com/posts/${postId}/comments`,
        { content: value.content },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("userToken")}`,
          },
        },
      );

      if (res.data.success) {
        toast.success("Your comment was added successfully!");
        queryClient.invalidateQueries({ queryKey: ["getUserPosts"] });
        queryClient.invalidateQueries({ queryKey: ["getAllPosts"] });
        queryClient.invalidateQueries({ queryKey: ["getSinglePost"] });
        queryClient.invalidateQueries({ queryKey: ["getPostComments"] });
        reset();
        const modalEl = document.getElementById(modalId);
        if (modalEl) modalEl.checked = false;
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not add comment."));
    }
  }

  return (
    <>
      <label
        htmlFor={modalId}
        className="btn w-1/3 inline-flex items-center justify-center gap-2"
      >
        <i className="fa-solid fa-comment text-lg leading-none"></i>
        <span>Comment</span>
      </label>
      <input type="checkbox" id={modalId} className="modal-toggle" />
      <div className="modal" role="dialog">
        <div className="modal-box">
          <form onSubmit={handleSubmit(addComment)}>
            <fieldset className="fieldset -mt-2">
              <div className="flex justify-between items-center">
                <legend className="fieldset-legend text-xl">Add Comment</legend>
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
                <button className=" btn btn-neutral rounded">Submit</button>
              </div>
            </fieldset>
          </form>
        </div>
      </div>
    </>
  );
}
