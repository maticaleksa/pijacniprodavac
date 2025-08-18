// New: src/components/AppLayout.js
"use client";

import React from "react";
import StoreHeader from "./StoreHeader";

const AppLayout = ({
  children,
  showHeader = true,
  headerProps = {},
  headerSlot = null, // pass a custom ReactNode to fully override the header
  className = "min-h-screen bg-[#f5f6fa] font-sans",
}) => {
  return (
    <div className={className}>
      {showHeader ? (headerSlot ?? <StoreHeader {...headerProps} />) : null}
      {children}
    </div>
  );
};

export default AppLayout;
