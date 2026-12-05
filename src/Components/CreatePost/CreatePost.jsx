import React from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { getApiErrorMessage } from "../../utils/apiError";

export default function CreatePost() {
  let queryClient = useQueryClient();

  const form = useForm({
    defaultValues: {
      body: "",
      image: "",
    },
  });

  const { register, handleSubmit, reset } = form;

  // async function handleAddPost(value) {
  //   let postData = new FormData();
  //   postData.append("body", value.body);
  //   postData.append("image", value.image[0]);

  //   try {
  //     let res = await axios.post(
  //       `https://route-posts.routemisr.com/posts`,
  //       postData,
  //       {
  //         headers: {
  //           Authorization: `Bearer ${localStorage.getItem("userToken")}`,
  //         },
  //       }
  //     );

  //     if (res.data.success) {
  //       toast.success("Your post was added successfully!");
  //       queryClient.invalidateQueries({ queryKey: ["getUserPosts"] });
  //       queryClient.invalidateQueries({ queryKey: ["getAllPosts"] });
  //       queryClient.invalidateQueries({ queryKey: ["getSinglePost"] });
  //       reset();
  //     }
  //   } catch (err) {
  //     toast.error(err.response?.data?.error || "Could not save.");
  //   }
  // }

  async function handleAddPost(value) {
    const trimmedBody = value.body?.trim();
    const imageFile = value.image?.[0];
    if (!trimmedBody && !imageFile) {
      toast.error("Please enter text or choose an image.");
      return;
    }

    let postData = new FormData();
    if (trimmedBody) {
      postData.append("body", trimmedBody);
    }
    if (imageFile) {
      postData.append("image", imageFile);
    }

    const savePost = axios.post(
      `https://route-posts.routemisr.com/posts`,
      postData,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("userToken")}`,
        },
      },
    );

    toast.promise(savePost, {
      loading: "Saving...",
      success: (res) => {
        if (res.data.success) {
          queryClient.invalidateQueries({ queryKey: ["getUserPosts"] });
          queryClient.invalidateQueries({ queryKey: ["getAllPosts"] });
          queryClient.invalidateQueries({ queryKey: ["getSinglePost"] });
          reset();
          return <b>Your post was added successfully!</b>;
        }
        return <b>Unexpected response</b>;
      },
      error: (err) => <b>{getApiErrorMessage(err, "Could not save.")}</b>,
    });
  }

  return (
    <>
      <form onSubmit={handleSubmit(handleAddPost)}>
        <fieldset className="fieldset bg-base-200 border-base-300 rounded-box lg:w-3xl md:w-2xl sm:w-md border p-4 sm:mx-auto mx-4">
          <div className="flex justify-between items-center">
            <legend className="fieldset-legend text-xl">Add Post</legend>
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

            <button className="btn btn-neutral ">Submit</button>
          </div>
        </fieldset>
      </form>
    </>
  );
}
