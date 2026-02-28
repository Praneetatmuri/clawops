"use client";

import { SplitLayout } from "@/core/components/layout/SplitLayout";
import { ChatSidebar } from "@/core/components/chat/ChatSidebar";
import { DevOpsDashboard } from "./dashboard/DevOpsDashboard";

export default function Home() {
  return (
    <SplitLayout main={<DevOpsDashboard />} sidebar={<ChatSidebar />} />
  );
}
