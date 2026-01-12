"use client";

import { useState } from "react";
import Header from "@/components/Header";

export default function HeaderWrapper() {
  const [activeTab, setActiveTab] = useState("Review");
  return <Header activeTab={activeTab} onTabChange={setActiveTab} />;
}