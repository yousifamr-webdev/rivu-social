import React from "react";
import "./DeletePost.module.css";
import axios from "axios";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { getApiErrorMessage } from "../../utils/apiError";

export default function DeletePost({ postId }) {
  let queryClient = useQueryClient();

  function DeletePost() {
    axios
      .delete(`https://route-posts.routemisr.com/posts/${postId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("userToken")}`,
        },
      })
      .then((res) => {
        if (res.data.success) {
          toast.success("Your post was deleted successfully!");
          queryClient.invalidateQueries({ queryKey: ["getUserPosts"] });
          queryClient.invalidateQueries({ queryKey: ["getAllPosts"] });
          queryClient.invalidateQueries({ queryKey: ["getSinglePost"] });
        }
      })
      .catch((err) => {
        toast.error(getApiErrorMessage(err, "Could not delete post."));
      });
  }

  return (
    <button
      onClick={() => {
        DeletePost();
      }}
    >
      Delete
    </button>
  );
}
