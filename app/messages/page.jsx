import { IoChatbubbleEllipsesOutline } from "react-icons/io5";

export default function Messages() {
  return (
    <div className="flex items-center gap-1">
      <IoChatbubbleEllipsesOutline className="text-[#877EFF] text-3xl" />
      <h1 className="text-2xl font-semibold">Messages</h1>
    </div>
  );
}
