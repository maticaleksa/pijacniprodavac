// Updated: src/components/CheckoutForm.js
"use client"

import React, { useEffect, useState } from "react";
import { X, ShoppingCart, CheckCircle } from "lucide-react";

const CheckoutForm = ({ onSubmit, onClose, cartItems = [], total = 0, isLoading = false }) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    notes: ""
  });
  const [submitting, setSubmitting] = useState(false);

  // Lock page scroll while modal is open
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => (document.body.style.overflow = prev);
  }, []);

  const update = (field) => (e) =>
    setFormData((s) => ({ ...s, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      // If you have a backend endpoint, place the fetch here and pass its result to onSubmit.
      // Example:
      // const res = await fetch("/api/orders", { method: "POST", body: JSON.stringify({ formData, cartItems, total }) });
      // const data = await res.json();
      // onSubmit(data);

      onSubmit({ success: true, payload: { formData, cartItems, total } });
    } catch (err) {
      onSubmit({ success: false, error: err?.message || "Unknown error" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal */}
      <div className="absolute inset-0 flex items-end md:items-center justify-center p-2 sm:p-4">
        <div className="w-full max-w-lg md:max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between p-4 sm:p-5 border-b">
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-blue-600" />
              <h3 className="text-lg font-semibold">Checkout</h3>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-gray-100"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Content (scrolls) */}
          <form onSubmit={handleSubmit} className="max-h-[70vh] overflow-y-auto">
            <div className="p-4 sm:p-6 space-y-6">
              {/* Cart summary */}
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-3">
                  Your Items
                </h4>
                <div className="border rounded-xl divide-y max-h-44 overflow-y-auto">
                  {cartItems.length === 0 ? (
                    <div className="p-4 text-sm text-gray-500">Your cart is empty.</div>
                  ) : (
                    cartItems.map((item) => (
                      <div key={item.id} className="p-4 flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {item.title}
                          </p>
                          <p className="text-xs text-gray-500 truncate">
                            Qty: {item.quantity}
                          </p>
                        </div>
                        <div className="text-sm font-semibold text-gray-900 shrink-0">
                          {item.price}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Total */}
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-700">Total</span>
                <span className="text-lg font-bold text-emerald-600">
                  €{Number(total || 0).toFixed(2)}
                </span>
              </div>

              {/* Customer info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="col-span-1 sm:col-span-2">
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Full name
                  </label>
                  <input
                    required
                    type="text"
                    value={formData.name}
                    onChange={update("name")}
                    className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    required
                    type="email"
                    value={formData.email}
                    onChange={update("email")}
                    className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="john@example.com"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Phone
                  </label>
                  <input
                    required
                    type="tel"
                    value={formData.phone}
                    onChange={update("phone")}
                    className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="+381 6x xxx xxxx"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Address
                  </label>
                  <input
                    required
                    type="text"
                    value={formData.address}
                    onChange={update("address")}
                    className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Street, number, city"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Notes (optional)
                  </label>
                  <textarea
                    value={formData.notes}
                    onChange={update("notes")}
                    className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={3}
                    placeholder="Anything we should know about your order?"
                  />
                </div>
              </div>
            </div>

            {/* Footer (sticky inside modal) */}
            <div className="sticky bottom-0 bg-white border-t p-4 sm:p-5 flex flex-col sm:flex-row gap-3 sm:gap-4">
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto px-4 py-2.5 border rounded-lg text-sm font-semibold hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading || submitting || cartItems.length === 0}
                className="w-full sm:w-auto px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 flex items-center justify-center gap-2"
              >
                <CheckCircle className="h-4 w-4" />
                {submitting || isLoading ? "Placing order..." : "Place order"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CheckoutForm;
