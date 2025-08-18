// Updated: src/components/StoreHeader.js
"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import useCartStore from "@/stores/cartStore";

const StoreHeader = ({ title = "kerrito", logoSrc = "/kerrito-logo.png" }) => {
  const { getCartItemCount, openCheckout } = useCartStore();
  const cartCount = getCartItemCount();

  return (
    <div className="bg-[#0055a6] sticky top-0 z-40 shadow-md">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/store" className="flex items-center gap-3">
            <Image
              src={logoSrc}
              alt="kerrito logo"
              width={36}
              height={36}
              priority
              className="rounded-md"
            />
            <h1 className="text-2xl font-bold text-white tracking-tight">
              {title}
            </h1>
          </Link>

          {cartCount > 0 && (
            <button
              onClick={openCheckout}
              className="flex items-center gap-2 px-4 py-2 bg-[#ff6b35] text-white rounded-lg text-sm font-semibold hover:bg-[#ff5720] transition-colors"
            >
              <ShoppingCart className="h-4 w-4" />
              Cart ({cartCount})
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default StoreHeader;
