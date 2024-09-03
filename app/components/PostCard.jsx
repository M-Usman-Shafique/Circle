// app/components/PostCard.jsx
import { useState, useRef, useEffect } from "react";
import { multiFormatDateString } from "@/lib/date";
import { BsThreeDots } from "react-icons/bs";
import { getAvatarBgColor } from "@/lib/Avatar";
import { AiOutlineComment } from "react-icons/ai";
import { AiOutlineHeart, AiFillHeart } from "react-icons/ai";
import { GoTrash } from "react-icons/go";
import Comments from "./Comments";
import Link from "next/link";
import Image from "next/image";

export default function PostCard({
  post,
  session,
  onEdit,
  onDelete,
  onLike,
  onFetchComments,
}) {
  const [dropdownOpen, setDropdownOpen] = useState(null);
  const [commentBar, setCommentBar] = useState(null);
  const dropdownRef = useRef(null);

  const userName = post.user?.username || "Unknown User";
  const date = new Date(post.createdAt).toLocaleString();
  const formattedDate = multiFormatDateString(date);
  const firstLetter = userName.charAt(0).toUpperCase();
  const avatarLetter = getAvatarBgColor(firstLetter);
  const isUserPost = post.user?._id === session?.user.id;

  const handleEditPost = () => {
    onEdit(post._id);
  };

  const handleDeletePost = () => {
    onDelete(post._id);
  };

  const handleLikePost = () => {
    onLike(post._id, post.liked);
  };

  const handleCommentBarToggle = () => {
    setCommentBar(commentBar === post._id ? null : post._id);
    onFetchComments(post._id);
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

//   return (
//     <div
//       key={post._id}
//       className="post-card relative bg-black text-white p-6 rounded-3xl border border-gray-700 shadow-lg"
//     >
//       {isUserPost && (
//         <div className="relative">
//           <button
//             className="absolute top-0 right-3 text-white opacity-30 hover:opacity-60"
//             onClick={() =>
//               setDropdownOpen(dropdownOpen === post._id ? null : post._id)
//             }
//           >
//             <BsThreeDots className="text-3xl" />
//           </button>
//           {dropdownOpen === post._id && (
//             <div
//               ref={dropdownRef}
//               className="absolute top-8 right-0 bg-black text-white rounded-lg shadow-lg border border-gray-700"
//             >
//               <button
//                 onClick={handleEditPost}
//                 className="flex items-center pr-16 py-2 pl-3 text-lg w-full hover:bg-slate-900 rounded-t-md  text-[#877EFF] border-b border-gray-800"
//               >
//                 <img
//                   src={"/edit.svg"}
//                   alt="edit"
//                   width={21}
//                   height={21}
//                   className="mr-2"
//                 />
//                 Edit
//               </button>
//               <button
//                 onClick={handleDeletePost}
//                 className="flex items-center pr-16 py-2 pl-3 text-lg  w-full hover:bg-slate-900 rounded-b-md text-red-600"
//               >
//                 <GoTrash className="inline-block text-xl mr-2" />
//                 Delete
//               </button>
//             </div>
//           )}
//         </div>
//       )}
//       <Link href={`/profile/${post.user._id}`} key={post.user._id}>
//         <div className="flex items-center space-x-4 mb-4">
//           <div
//             className={`w-12 h-12 flex items-center justify-center rounded-full text-black font-semibold text-xl ${avatarLetter}`}
//           >
//             {firstLetter}
//           </div>
//           <div className="flex flex-col">
//             <span className="font-semibold text-xl">{userName}</span>
//             <span className="text-gray-400 text-sm">{formattedDate}</span>
//           </div>
//         </div>
//       </Link>
//       <p className="mb-4 text-lg leading-relaxed">{post.caption}</p>
//       {post.images.length > 0 && (
//         <div
//           className={`${
//             post.images.length === 1
//               ? "flex justify-center"
//               : "grid grid-cols-1 sm:grid-cols-2 gap-2"
//           }`}
//         >
//           {post.images.map((image, index) => (
//             <div
//               key={index}
//               className={`${
//                 post.images.length === 1
//                   ? "flex justify-center items-center"
//                   : "flex justify-center"
//               }`}
//             >
//               <img
//                 src={image.url}
//                 alt={`Image ${index + 1}`}
//                 className={`${
//                   post.images.length === 1
//                     ? "flex justify-center items-center max-w-[100%] max-h-[100%] mx-auto rounded-xl"
//                     : "flex justify-center rounded-2xl"
//                 }`}
//               />
//             </div>
//           ))}
//         </div>
//       )}
//       <div className="flex justify-between items-center mt-8">
//         <div
//           onClick={handleLikePost}
//           className="flex items-center gap-1 cursor-pointer"
//         >
//           {post.liked ? (
//             <AiFillHeart className="text-red-600 text-2xl" />
//           ) : (
//             <AiOutlineHeart className="text-[#877EFF] text-2xl" />
//           )}
//           <span className="text-lg">{post.likeCount}</span>
//         </div>
//         <div
//           onClick={handleCommentBarToggle}
//           className="flex items-center gap-1 cursor-pointer"
//         >
//           <AiOutlineComment className="text-[#877EFF] text-2xl" />
//           <span className="text-lg">{post.comments.length}</span>
//         </div>
//       </div>
//       {commentBar === post._id && (
//         <Comments
//           postId={post._id}
//           initialComments={post.comments}
//           fetchComments={onFetchComments}
//           commentBar={commentBar}
//         />
//       )}
//     </div>
//   );
// }





return (
  <div
    key={post._id}
    className="post-card relative bg-black text-white p-4 md:p-6 rounded-2xl border border-gray-700 shadow-lg max-w-full md:max-w-[600px] mx-auto"
  >
    {isUserPost && (
      <div className="relative">
        <button
          className="absolute top-0 right-3 text-white opacity-30 hover:opacity-60"
          onClick={() =>
            setDropdownOpen(dropdownOpen === post._id ? null : post._id)
          }
        >
          <BsThreeDots className="text-2xl md:text-3xl" />
        </button>
        {dropdownOpen === post._id && (
          <div
            ref={dropdownRef}
            className="absolute top-8 right-0 bg-black text-white rounded-lg shadow-lg border border-gray-700"
          >
            <button
              onClick={handleEditPost}
              className="flex items-center pr-16 py-2 pl-3 text-base md:text-lg w-full hover:bg-slate-900 rounded-t-md text-[#877EFF] border-b border-gray-800"
            >
              <Image
                src={"/edit.svg"}
                alt="edit"
                width={20}
                height={20}
                className="mr-2"
              />
              Edit
            </button>
            <button
              onClick={handleDeletePost}
              className="flex items-center pr-16 py-2 pl-3 text-base md:text-lg w-full hover:bg-slate-900 rounded-b-md text-red-600"
            >
              <GoTrash className="inline-block text-lg md:text-xl mr-2" />
              Delete
            </button>
          </div>
        )}
      </div>
    )}
    <Link href={`/profile/${post.user._id}`} key={post.user._id}>
      <div className="flex items-center space-x-3 md:space-x-4 mb-3 md:mb-4">
        <div
          className={`w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-full text-black font-semibold text-lg md:text-xl ${avatarLetter}`}
        >
          {firstLetter}
        </div>
        <div className="flex flex-col">
          <span className="font-semibold text-lg md:text-xl">{userName}</span>
          <span className="text-gray-400 text-sm">{formattedDate}</span>
        </div>
      </div>
    </Link>
    <p className="mb-3 md:mb-4 text-base md:text-lg leading-relaxed">{post.caption}</p>
    {post.images.length > 0 && (
      <div
        className={`${
          post.images.length === 1
            ? "flex justify-center"
            : "grid grid-cols-1 sm:grid-cols-2 gap-2"
        }`}
      >
        {post.images.map((image, index) => (
          <div
            key={index}
            className={`${
              post.images.length === 1
                ? "flex justify-center items-center"
                : "flex justify-center"
            }`}
          >
            <Image
              src={image.url}
              alt={`Image ${index + 1}`}
              width={600}
              height={600}
              priority={true}
              className={`${
                post.images.length === 1
                  ? "max-w-full max-h-full mx-auto rounded-xl"
                  : "w-full h-auto object-cover rounded-2xl"
              }`}
            />
          </div>
        ))}
      </div>
    )}
    <div className="flex justify-between items-center mt-4">
      <div
        onClick={handleLikePost}
        className="flex items-center gap-1 cursor-pointer"
      >
        {post.liked ? (
          <AiFillHeart className="text-red-600 text-xl md:text-2xl" />
        ) : (
          <AiOutlineHeart className="text-[#877EFF] text-xl md:text-2xl" />
        )}
        <span className="text-base md:text-lg">{post.likeCount}</span>
      </div>
      <div
        onClick={handleCommentBarToggle}
        className="flex items-center gap-1 cursor-pointer"
      >
        <AiOutlineComment className="text-[#877EFF] text-xl md:text-2xl" />
        <span className="text-base md:text-lg">{post.comments.length}</span>
      </div>
    </div>
    {commentBar === post._id && (
      <Comments
        postId={post._id}
        initialComments={post.comments}
        fetchComments={onFetchComments}
        commentBar={commentBar}
      />
    )}
  </div>
);
}