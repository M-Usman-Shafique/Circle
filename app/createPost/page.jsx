// app/CreatePost.js
"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { TbPhotoPlus, TbCloudUpload } from "react-icons/tb";
import { AiOutlineClose } from "react-icons/ai";
import { useRouter } from "next/navigation";
import Loading from "../components/Loading";
import Image from "next/image";

export default function CreatePost() {
  const { data: session, status } = useSession();
  const [caption, setCaption] = useState("");
  const [files, setFiles] = useState([]);
  const [isPreview, setIsPreview] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/signin");
    }
  }, [status, router]);

  const handleCaptionChange = (e) => {
    setCaption(e.target.value);
  };

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setFiles((prevFiles) => [...prevFiles, ...selectedFiles]);
    setIsPreview(true);
  };

  const handleRemoveImage = (index) => {
    setFiles((prevFiles) => prevFiles.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    if (caption.trim() === "" && files.length === 0) {
      alert("Please provide a caption or select files to upload.");
      setIsLoading(false);
      return;
    }

    try {
      const data = new FormData();
      if (caption.trim()) {
        data.append("caption", caption.trim());
      }
      files.forEach((file) => data.append("files", file));

      const response = await fetch("/api/posts", {
        method: "POST",
        body: data,
      });

      const result = await response.json();

      if (result.success) {
        setCaption("");
        setFiles([]);
        setIsPreview(false);
        router.push("/");
      } else {
        console.error("Failed to create post.");
      }
    } catch (error) {
      console.error("Error submitting post:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setCaption("");
    setFiles([]);
    setIsPreview(false);
  };

  if (status === "loading" || status === "unauthenticated") {
    return <Loading />;
  }

  return (
    <div className="max-w-full mx-2 lg:mx-auto my-20 md:mt-12 mb-20 lg:mb-5 bg-black text-white rounded-lg shadow-lg">
      <div className="flex gap-2 items-center">
        <Image
          src={"/create.svg"}
          alt="create"
          width={35}
          height={35}
        />
        <span className="text-2xl md:text-3xl font-bold">Create Post</span>
      </div>
      <form onSubmit={handleSubmit} className="flex flex-col mt-8">
        <div className="mb-4">
          <textarea
            id="caption"
            value={caption}
            onChange={handleCaptionChange}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            className="hide-scroll w-full min-h-36 p-3 bg-[#101012] rounded-lg text-base text-white placeholder-gray-500 resize-none focus:outline-1 focus:outline-[#877EFF] outline-none"
            placeholder={`What's on your mind, ${session.user.name}?`}
          />
          {isPreview && (
            <div className="flex flex-wrap gap-3 mt-2">
              {files.map((file, index) => (
                <div
                  key={index}
                  className="relative w-56 h-auto overflow-hidden border border-gray-600 rounded-lg"
                >
                  <img
                    src={URL.createObjectURL(file)}
                    alt={`post-${index}`}
                    className="w-full h-full rounded-md shadow-lg object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(index)}
                    className="absolute top-2 right-2 bg-gray-800 p-1 rounded-full text-white"
                  >
                    <AiOutlineClose size={20} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="mb-4">
          <label
            htmlFor="file"
            className="flex flex-col items-center justify-center w-full h-64 bg-[#101012] rounded-lg cursor-pointer"
          >
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <Image
                src={"/upload.svg"}
                alt="upload"
                width={80}
                height={80}
              />
              <p className="my-3 text-sm font-semibold text-gray-500">
                <span>Click to upload</span> or <span>Drag
                & drop</span>
              </p>
              <p className="text-xs text-gray-500">SVG, PNG, JPG, GIF</p>
            </div>
            <input
              id="file"
              type="file"
              multiple
              onChange={handleFileChange}
              className="hidden"
              disabled={isLoading}
            />
          </label>
        </div>
        <div className="flex gap-1 justify-center md:justify-start">
          <button
            type="button"
            onClick={handleCancel}
            className="flex-1 bg-gray-700 px-4 py-[8px] text-base font-medium text-white rounded-md"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="flex-1 px-4 py-2 text-base font-medium text-white rounded-md hover:bg-[#7C67FE] bg-[#877EFF] active:scale-95"
          >
            {isLoading ? "Creating..." : "Create Post"}
          </button>
        </div>
      </form>
    </div>
  );
}
