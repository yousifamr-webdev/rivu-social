import React from "react";
import "./DeleteComment.module.css";
import axios from "axios";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "../../utils/apiError";

export default function DeleteComment({ id, postId }) {
  let queryClient = useQueryClient();
  async function handleDeleteComment() {
    try {
      let res = await axios.delete(
        `https://route-posts.routemisr.com/posts/${postId}/comments/${id}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("userToken")}`,
          },
        },
      );
      if (res.data.success) {
        toast.success("Your comment was deleted successfully!");
        queryClient.invalidateQueries({ queryKey: ["getUserPosts"] });
        queryClient.invalidateQueries({ queryKey: ["getAllPosts"] });
        queryClient.invalidateQueries({ queryKey: ["getSinglePost"] });
        queryClient.invalidateQueries({ queryKey: ["getPostComments"] });
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not delete comment."));
    }
  }

  return (
    <>
      <button
        onClick={() => {
          handleDeleteComment();
        }}
      >
        Delete
      </button>
    </>
  );
}
