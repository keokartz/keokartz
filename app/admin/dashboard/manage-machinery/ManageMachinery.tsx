"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Edit3,
  LoaderCircle,
  Plus,
  Search,
  Trash2,
  Package,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { getCloudinaryImageUrl } from "@/lib/image-optimization";

type Machinery = {
  _id: string;
  name: string;
  price: string;
  category: string;
  image: {
    url: string;
    publicId: string;
  };
  specifications: {
    label: string;
    value: string;
  }[];
  status: "available" | "out-of-stock";
  createdAt: string;
};

const categories = [
  { value: "injection-moulding", label: "Injection Moulding" },
  { value: "blow-moulding", label: "Blow Moulding" },
  { value: "pet-blowing", label: "PET Blowing" },
  { value: "auxiliary-equipment", label: "Auxiliary Equipment" },
  { value: "genuine-parts", label: "Genuine Parts" },
];

function categoryName(value: string) {
  return categories.find((item) => item.value === value)?.label ?? value;
}

export default function ManageMachinery() {
  const router = useRouter();

  const [machinery, setMachinery] = useState<Machinery[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchMachinery = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/machinery", {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not load machinery.");
      }

      setMachinery(result.machinery ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load machinery.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchMachinery();
  }, [fetchMachinery]);

  const filteredMachinery = useMemo(() => {
    return [...machinery]
      .filter((item) => {
        const matchesSearch = item.name
          .toLowerCase()
          .includes(search.trim().toLowerCase());

        const matchesCategory =
          category === "all" || item.category === category;

        const matchesStatus = status === "all" || item.status === status;

        return matchesSearch && matchesCategory && matchesStatus;
      })
      .sort((a, b) => {
        if (a.status === b.status) {
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        }

        return a.status === "available" ? -1 : 1;
      });
  }, [machinery, search, category, status]);

  async function handleDelete(item: Machinery) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.name}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    setDeletingId(item._id);
    setError("");

    try {
      const response = await fetch(`/api/admin/machinery/${item._id}`, {
        method: "DELETE",
        credentials: "same-origin",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not delete machinery.");
      }

      setMachinery((current) =>
        current.filter((product) => product._id !== item._id),
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not delete machinery.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  const availableCount = machinery.filter(
    (item) => item.status === "available",
  ).length;

  const outOfStockCount = machinery.filter(
    (item) => item.status === "out-of-stock",
  ).length;

  const inputClass =
    "w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-[#FF7A00] focus:ring-2 focus:ring-[#FF7A00]/10";

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto w-full max-w-7xl">
        {/* Top navigation */}
        <div className="mb-7">
          <Link
            href="/admin/dashboard"
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg text-sm font-medium text-slate-500 transition-colors duration-200 hover:text-[#FF7A00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] focus-visible:ring-offset-2"
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>
        </div>

        {/* Page heading */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#FF7A00]">
              Product Catalogue
            </p>

            <h1 className="font-montserrat text-2xl font-bold tracking-tight text-[#0B2545] sm:text-3xl">
              Manage Machinery
            </h1>

            <p className="mt-2 max-w-lg text-sm leading-6 text-slate-500">
              View, organise and manage your machinery products from one place.
            </p>
          </div>

          <Link
            href="/admin/dashboard/add-machinery"
            className="group inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#FF7A00] px-5 py-3 text-sm font-bold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#e96e00] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] focus-visible:ring-offset-2 active:translate-y-0 sm:w-auto"
          >
            <Plus size={18} />
            Add Machinery
            <ArrowUpRight
              size={16}
              className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
        </div>

        {/* Summary cards */}
        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="group rounded-xl border border-slate-200 border-t-[3px] border-t-[#0B2545] bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-slate-300 hover:shadow-md">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Total Machinery
              </p>
              <div className="rounded-lg bg-blue-50 p-2.5 text-[#0B2545] transition-colors group-hover:bg-blue-100">
                <Package size={19} />
              </div>
            </div>
            <p className="mt-3 font-montserrat text-3xl font-bold text-[#0B2545]">
              {machinery.length}
            </p>
            <p className="mt-1 text-xs text-slate-400">Products in catalogue</p>
          </div>

          <div className="group rounded-xl border border-slate-200 border-t-[3px] border-t-emerald-500 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-md">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">Available</p>
              <div className="rounded-lg bg-emerald-50 p-2.5 text-emerald-600 transition-colors group-hover:bg-emerald-100">
                <CheckCircle2 size={19} />
              </div>
            </div>
            <p className="mt-3 font-montserrat text-3xl font-bold text-emerald-600">
              {availableCount}
            </p>
            <p className="mt-1 text-xs text-slate-400">Currently available</p>
          </div>

          <div className="group rounded-xl border border-slate-200 border-t-[3px] border-t-slate-400 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-slate-300 hover:shadow-md">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">Out of Stock</p>
              <div className="rounded-lg bg-slate-100 p-2.5 text-slate-500 transition-colors group-hover:bg-slate-200">
                <AlertCircle size={19} />
              </div>
            </div>
            <p className="mt-3 font-montserrat text-3xl font-bold text-slate-600">
              {outOfStockCount}
            </p>
            <p className="mt-1 text-xs text-slate-400">Currently unavailable</p>
          </div>
        </div>

        {/* Filters */}
        <div className="mt-7 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-4">
            <h2 className="font-montserrat text-sm font-bold text-[#0B2545]">
              Find Machinery
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Search and filter your product catalogue.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div className="relative min-w-0">
              <Search
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search machinery..."
                aria-label="Search machinery"
                className={`${inputClass} pl-10`}
              />
            </div>

            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              aria-label="Filter by category"
              className={`${inputClass} cursor-pointer`}
            >
              <option value="all">All Categories</option>
              {categories.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>

            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              aria-label="Filter by availability"
              className={`${inputClass} cursor-pointer`}
            >
              <option value="all">All Availability</option>
              <option value="available">Available</option>
              <option value="out-of-stock">Out of Stock</option>
            </select>
          </div>
        </div>

        {/* Error message */}
        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Machinery list */}
        <div className="mt-7 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-5">
            <div>
              <h2 className="font-montserrat text-sm font-bold text-[#0B2545] sm:text-base">
                Machinery Products
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Manage your existing products.
              </p>
            </div>

            <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
              {filteredMachinery.length} products
            </span>
          </div>

          {loading ? (
            <div className="flex min-h-52 items-center justify-center gap-3 text-sm text-slate-500">
              <LoaderCircle size={20} className="animate-spin text-[#FF7A00]" />
              Loading products...
            </div>
          ) : filteredMachinery.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <Package size={22} />
              </div>

              <p className="font-montserrat font-bold text-[#0B2545]">
                {machinery.length === 0
                  ? "No machinery added yet."
                  : "No matching machinery found."}
              </p>

              <p className="mt-2 text-sm text-slate-500">
                {machinery.length === 0
                  ? "Add your first product to get started."
                  : "Try changing your search or filters."}
              </p>

              {machinery.length === 0 && (
                <Link
                  href="/admin/dashboard/add-machinery"
                  className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#FF7A00] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#e96e00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] focus-visible:ring-offset-2"
                >
                  <Plus size={16} />
                  Add your first product
                </Link>
              )}
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredMachinery.map((item) => (
                <div
                  key={item._id}
                  className="group flex flex-col gap-4 p-4 transition-colors duration-200 hover:bg-slate-50/70 sm:flex-row sm:items-center sm:p-5"
                >
                  {/* Product image */}
                  <div className="flex h-36 w-full shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-100 bg-[#F8FAFC] p-3 sm:h-24 sm:w-32">
                    <img
  src={getCloudinaryImageUrl(item.image.url, 800)}
  alt={item.name}
  loading="lazy"
  decoding="async"
  className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
/>
                  </div>

                  {/* Product details */}
                  <div className="min-w-0 flex-1">
                    <h3 className="font-montserrat font-bold text-[#0B2545] transition-colors group-hover:text-[#FF7A00]">
                      {item.name}
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      {categoryName(item.category)}
                    </p>

                    <p className="mt-1 text-sm font-semibold text-slate-700">
                      {item.price}
                    </p>

                    <span
                      className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        item.status === "available"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {item.status === "available"
                        ? "Available"
                        : "Out of Stock"}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex w-full shrink-0 gap-2 sm:w-auto">
                    <button
                      type="button"
                      onClick={() =>
                        router.push(
                          `/admin/dashboard/manage-machinery/${item._id}/edit`,
                        )
                      }
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-[#0B2545] transition-all duration-200 hover:border-[#FF7A00] hover:bg-orange-50/60 hover:text-[#FF7A00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] focus-visible:ring-offset-2 active:scale-[0.98] sm:flex-none"
                    >
                      <Edit3 size={16} />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleDelete(item)}
                      disabled={deletingId === item._id}
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-red-100 px-4 py-2.5 text-sm font-semibold text-red-600 transition-all duration-200 hover:border-red-200 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
                    >
                      {deletingId === item._id ? (
                        <LoaderCircle size={16} className="animate-spin" />
                      ) : (
                        <Trash2 size={16} />
                      )}
                      {deletingId === item._id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bottom spacing */}
        <div className="h-6" />
      </div>
    </div>
  );
}
