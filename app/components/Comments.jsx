// app/components/Comments.jsx
"use client";
import { useState, useEffect, useRef } from "react";
import { multiFormatDateString } from "@/lib/date";
import { GoTrash } from "react-icons/go";
import { PiPaperPlaneTiltLight } from "react-icons/pi";
import { RiLoader2Line } from "react-icons/ri";
import { HiOutlineDotsVertical } from "react-icons/hi";
import { getAvatarBgColor } from "@/lib/Avatar";
import { useSession } from "next-auth/react";
import { database, ref, onValue } from "@/lib/firebase";

export default function Comments({
  postId,
  commentBar,
  initialComments,
  fetchComments,
}) {
  const { data: session } = useSession();
  const [comments, setComments] = useState(initialComments);
  const [newComment, setNewComment] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(null);
  const dropdownRef = useRef(null);
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingCommentText, setEditingCommentText] = useState("");
  const inputRef = useRef(null);
  const editInputRef = useRef(null);

  useEffect(() => {
    if (commentBar === postId && inputRef.current) {
      inputRef.current.focus();
    }
  }, [commentBar, postId]);

  useEffect(() => {
    const commentsRef = ref(database, `posts/${postId}/comments`);

    const unsubscribe = onValue(commentsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const updatedComments = Object.keys(data).map((key) => ({
          ...data[key],
          id: data[key].id || data[key]._id,
        }));
        setComments(updatedComments);
      } else {
        setComments([]);
      }
    });

    return () => unsubscribe();
  }, [postId]);

  useEffect(() => {
    if (editInputRef.current) {
      editInputRef.current.focus();
    }
  }, [editingCommentId]);

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await fetch(`/api/posts/${postId}/comment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId, text: newComment }),
      });
      const data = await res.json();
      if (data.success) {
        fetchComments(postId);
        setNewComment("");
      }
      setIsLoading(false);
    } catch (error) {
      console.error("Error adding comment:", error);
      setIsLoading(false);
    }
  };

  const handleEditComment = (commentId) => {
    setEditingCommentId(commentId);
    const comment = comments.find((comment) => comment.id === commentId);
    setEditingCommentText(comment?.text || "");
  };

  const handleUpdateComment = async (commentId, e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await fetch(`/api/posts/${postId}/comment/${commentId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: editingCommentText }),
      });
      const data = await res.json();
      if (data.success) {
        fetchComments(postId);
        setEditingCommentId(null);
      }
      setIsLoading(false);
    } catch (error) {
      console.error("Error updating comment:", error);
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setEditingCommentId(null);
    setEditingCommentText("");
  };

  const handleDeleteComment = async (commentId) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/posts/${postId}/comment/${commentId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        console.log("deleted");
      }
      setIsLoading(false);
    } catch (error) {
      console.error("Error deleting comment:", error);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="flex flex-col mt-6 border-t border-slate-700">
      {comments.map((comment) => {
        // console.log("comment:", comment)
        const commentId = comment.id || comment._id;
        const commentDate = new Date(comment.createdAt).toLocaleString();
        const formattedCommentDate = multiFormatDateString(commentDate);
        const userComment = comment.user?.username || "Unknown User";
        const firstLetter = userComment.charAt(0).toUpperCase();
        const avatarLetter = getAvatarBgColor(firstLetter);
        const isEditing = editingCommentId === commentId;
        // console.log("commentId:", commentId)

        return (
          <div key={commentId} className="mt-4 flex items-start">
            <div className="flex space-x-2">
              <div
                className={`w-9 h-9 flex items-center justify-center rounded-full text-black font-semibold ${avatarLetter}`}
              >
                {firstLetter}
              </div>
              <div className="comment-bubble relative flex flex-col flex-wrap rounded-full rounded-tl-none border border-gray-700 pl-5 pr-10 py-2 max-w-96 break-words">
                <div className="flex flex-wrap gap-3 items-center">
                  <span className="font-semibold text-sm">{userComment}</span>
                  <span className="text-gray-400 text-sm">
                    {formattedCommentDate}
                  </span>
                  {comment.user?.id === session?.user.id && !isEditing && (
                    <HiOutlineDotsVertical
                      onClick={() =>
                        setDropdownOpen(
                          dropdownOpen === comment.id ? null : comment.id
                        )
                      }
                      className="absolute top-5 right-2 opacity-40 cursor-pointer text-lg"
                    />
                  )}
                  {dropdownOpen === comment.id && !isEditing && (
                    <div
                      ref={dropdownRef}
                      className="absolute top-6 -right-24 bg-black text-white rounded-lg shadow-lg border border-gray-700 z-50"
                    >
                      <button
                        onClick={() => {
                          handleEditComment(comment.id);
                          setDropdownOpen(null);
                        }}
                        className="flex items-center pr-5 py-2 pl-2 w-full hover:bg-slate-900 rounded-t-md text-[#877EFF] border-b border-gray-800"
                      >
                        <img
                          src={"/edit.svg"}
                          alt="edit"
                          width={20}
                          height={20}
                          className="mr-2"
                        />
                        Edit
                      </button>
                      <button
                        onClick={() => {
                          handleDeleteComment(comment.id);
                          setDropdownOpen(null);
                        }}
                        className="flex items-center pr-5 py-2 pl-2 w-full hover:bg-slate-900 rounded-b-md text-red-600"
                      >
                        <GoTrash className="inline-block text-lg mr-2" /> Delete
                      </button>
                    </div>
                  )}
                </div>
                {isEditing ? (
                  <form
                    onSubmit={(e) => handleUpdateComment(comment.id, e)}
                  >
                    <input
                      type="text"
                      value={editingCommentText}
                      required
                      ref={editInputRef}
                      onChange={(e) => setEditingCommentText(e.target.value)}
                      className="bg-transparent outline-none w-full text-white mt-2"
                    />
                    <div className="flex gap-3 justify-end mt-2 text-sm">
                      <button
                        type="button"
                        onClick={handleCancel}
                        className="text-red-600 border border-slate-700 rounded-md py-[2px] px-[4px]"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="text-green-500 border border-slate-700 rounded-md py-[2px] px-[4px]"
                      >
                        {isLoading ? "Updating..." : "Update"}
                      </button>
                    </div>
                  </form>
                ) : (
                  <p className="text-sm text-slate-200 mt-1">{comment.text}</p>
                )}
              </div>
            </div>
          </div>
        );
      })}
      <form
        onSubmit={handleCommentSubmit}
        className="flex mt-4 items-center"
      >
        <input
          type="text"
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Add a comment..."
          required
          ref={inputRef}
          className="flex-grow px-4 py-3 bg-transparent text-white rounded-full border border-slate-700 outline-none focus:border-[#877EFF] mr-2"
        />
        <button type="submit" className="text-[#877EFF]">
          {isLoading ? (
            <RiLoader2Line className="animate-spin text-2xl" />
          ) : (
            <PiPaperPlaneTiltLight className="text-[27px]" />
          )}
        </button>
      </form>
    </div>
  );
}
