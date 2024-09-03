// app/posts/[postId]/editPost/page.jsx
"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { TbPhotoPlus, TbCloudUpload } from "react-icons/tb";
import { AiOutlineClose } from "react-icons/ai";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";

export default function EditPost() {
  const { data: session } = useSession();
  const [caption, setCaption] = useState("");
  const [files, setFiles] = useState([]);
  const [currentFiles, setCurrentFiles] = useState([]);
  const [isPreview, setIsPreview] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { postId } = useParams();

  useEffect(() => {
    const fetchPostData = async () => {
      if (!postId) return;
  
      try {
        const response = await fetch(`/api/posts/${postId}`);
        if (response.ok) {
          const data = await response.json();
          if (data) {
            setCaption(data.caption || "");
            setCurrentFiles(data.images || []);
          }
        } else {
          console.error("Failed to load post data");
        }
      } catch (error) {
        console.error("Error loading post data:", error);
      }
    };
  
    fetchPostData();
  }, [postId]);

  const handleFileChange = (e) => {
    const newFiles = Array.from(e.target.files);
    setFiles((prevFiles) => [...prevFiles, ...newFiles]);
    setIsPreview(true);
  };

  const handleEditPreview = (index) => {
    setFiles((prevFiles) => prevFiles.filter((_, i) => i !== index));
  };

  const handlePreview = (index) => {
    setCurrentFiles((prevFiles) => prevFiles.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!caption.trim() && files.length === 0 && currentFiles.length === 0) {
      alert("Please enter a caption or image to update.");
      return;
    }
    setIsLoading(true);
  
    try {
      const formData = new FormData();
      formData.append("caption", caption);
  
      // Add files that are new (edit-preview)
      files.forEach((file) => {
        formData.append("files", file);
      });
  
      // Add current files (current-preview) that the user still wants to keep
      formData.append("currentImages", JSON.stringify(currentFiles));
  
      const response = await fetch(`/api/posts/${postId}`, {
        method: "PUT",
        body: formData,
      });
  
      if (response.ok) {
        const updatedPost = await response.json();
        // Redirect or show a success message
        router.push("/");
      } else {
        console.error("Failed to update post");
      }
    } catch (error) {
      console.error("Error updating post:", error);
    } finally {
      setIsLoading(false);
    }
  };  

  const handleCancel = () => {
    router.push("/posts");
  };

  return (
    <div className="max-w-full mx-auto p-6 mt-8 ml-4 bg-black text-white rounded-lg shadow-lg">
      <div className="flex gap-2 items-center text-3xl font-bold">
            <Image
            src={"/edit.svg"}
            alt="edit"
            width={35}
            height={35}
            className=""
          />
        <span>Edit Post</span>
      </div>
      <form onSubmit={handleSubmit} className="flex flex-col mx-auto mt-8">
        <div className="mb-4">
          <textarea
            id="caption"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            className="hide-scroll w-full min-h-36 p-3 bg-[#101012] rounded-lg text-base text-white placeholder-gray-500 resize-none focus:outline-1 focus:outline-[#877EFF] outline-none"
            placeholder={`What's on your mind, ${session.user.name}?`}

          />
          <div className="flex flex-wrap gap-3">
            <div className="edit-preview flex flex-wrap">
              {isPreview && (
                <div className="flex flex-wrap gap-3 mt-2">
                  {files.map((file, index) => (
                    <div
                      key={index}
                      className="relative border border-gray-600 rounded-lg"
                    >
                      <img
                        src={URL.createObjectURL(file)}
                        alt={`post-${index}`}
                        className="w-56 h-auto rounded-md shadow-lg"
                      />
                      <button
                        type="button"
                        onClick={() => handleEditPreview(index)}
                        className="absolute top-2 right-2 bg-gray-800 p-1 rounded-full text-white"
                      >
                        <AiOutlineClose size={20} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="current-preview flex flex-wrap">
              {currentFiles && (
                <div className="flex flex-wrap gap-3 mt-2">
                  {currentFiles.map((file, index) => (
                    <div
                      key={index}
                      className="relative border border-gray-600 rounded-lg"
                    >
                      <img
                        src={file.url}
                        alt={`current-post-${index}`}
                        className="w-56 h-auto rounded-md shadow-lg"
                      />
                      <button
                        type="button"
                        onClick={() => handlePreview(index)}
                        className="absolute top-2 right-2 bg-gray-800 p-1 rounded-full text-white"
                      >
                        <AiOutlineClose size={20} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="mb-4">
          <label
            htmlFor="file"
            className="flex flex-col items-center justify-center w-full h-64 bg-[#101012] rounded-lg cursor-pointer hover:border-[#877EFF]"
          >
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <TbCloudUpload className="text-5xl text-gray-600" />
              <p className="mb-2 text-sm text-gray-500">
                <span className="font-semibold">Click to upload</span> or drag
                and drop
              </p>
              <p className="text-xs text-gray-500">SVG, PNG, JPG, GIF</p>
            </div>
            <input
              id="file"
              onChange={handleFileChange}
              type="file"
              multiple
              className="hidden"
            />
          </label>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleCancel}
            className="bg-gray-700 px-4 py-[8px] text-base font-medium text-white rounded-md active:scale-95"
          >
            Cancel
          </button>
          <button
            type="submit"
            className={`px-4 py-2 text-base font-medium text-white rounded-md ${
              isLoading
                ? "bg-indigo-200 text-slate-700 cursor-not-allowed"
                : "bg-[#877EFF] hover:bg-[#7C67FE]"
            }`}
            disabled={isLoading}
          >
            {isLoading ? "Updating..." : "Update"}
          </button>
        </div>
      </form>
    </div>
  );
}