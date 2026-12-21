"use client";

import React, { useState, useEffect } from "react";
import { useShop } from "@/hooks/useShop";
import { categoryService } from "@/services/categoryService";
import { productService } from "@/services/productService";
import { Category, CategoryInput } from "@/types/inventory";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/ui/PageHeader";
import { Modal } from "@/components/ui/Modal";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/Table";
import { CategoryModal } from "@/components/inventory/CategoryModal";
import {
  Tag,
  Search,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";

export default function CategoriesPage() {
  const { shop } = useShop();
  const shopId = shop.id;

  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);
  const [feedback, setFeedback] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const loadData = () => {
    const rawCategories = categoryService.getCategories(shopId);
    const allProducts = productService.getProducts(shopId);

    // Compute live product counts per category
    const withCounts = rawCategories.map((cat) => ({
      ...cat,
      productCount: allProducts.filter((p) => p.categoryId === cat.id).length,
    }));

    setCategories(withCounts);
  };

  useEffect(() => {
    loadData();
  }, [shopId]);

  const handleCreateOrUpdate = (data: CategoryInput) => {
    if (editingCategory) {
      const res = categoryService.updateCategory(shopId, editingCategory.id, data);
      if (res.category) {
        setFeedback({ message: `Updated category "${res.category.name}"`, type: "success" });
        loadData();
        return { success: true };
      }
      return { success: false, error: res.error };
    } else {
      const res = categoryService.createCategory(shopId, data);
      if (res.category) {
        setFeedback({ message: `Created category "${res.category.name}"`, type: "success" });
        loadData();
        return { success: true };
      }
      return { success: false, error: res.error };
    }
  };

  const handleDeleteConfirm = () => {
    if (!deletingCategory) return;
    const res = categoryService.deleteCategory(shopId, deletingCategory.id);
    if (res.success) {
      setFeedback({ message: `Deleted category "${deletingCategory.name}"`, type: "success" });
      setDeletingCategory(null);
      loadData();
    } else {
      setFeedback({ message: res.error || "Failed to delete", type: "error" });
    }
  };

  const filtered = categories.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.description && c.description.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Product Categories"
        description="Organize your products into shelf aisles and reporting groups"
        badge={
          <Badge variant="healthy" dot>
            {categories.length} Categories
          </Badge>
        }
        actions={
          <>
            <Link href="/inventory/products">
              <Button variant="outline" size="sm">
                View All SKUs
              </Button>
            </Link>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setEditingCategory(null);
                setIsModalOpen(true);
              }}
            >
              <Plus strokeWidth={1.5} className="w-4 h-4" />
              <span>Add Category</span>
            </Button>
          </>
        }
      />

      {feedback && (
        <div
          className={`p-3.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all ${
            feedback.type === "success"
              ? "bg-[#DCFCE7] text-[#15803D] border border-[#BBF7D0]"
              : "bg-[#FEE2E2] text-[#B91C1C] border border-[#FECACA]"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 strokeWidth={1.5} className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle strokeWidth={1.5} className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss notification"
            className="min-h-[44px] min-w-[44px] -my-2 -mr-2 flex items-center justify-center font-bold cursor-pointer"
          >
            ×
          </button>
        </div>
      )}

      {/* Search Bar */}
      <div className="surface-card p-4 flex items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search strokeWidth={1.5} className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#475569]" />
          <input
            type="text"
            placeholder="Search category name or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-11 pl-10 pr-3 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] bg-[#F8FAFC] focus:bg-white focus:outline-none focus:border-[#0F172A]"
          />
        </div>
        <span className="text-xs text-[#475569] hidden sm:inline-block tabular-nums">
          Showing {filtered.length} categories
        </span>
      </div>

      {/* Categories Table */}
      <div className="surface-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Category Name</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="text-center">Linked Products</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={4} className="py-12 text-center text-[#475569]">
                  No categories found matching your search.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((cat) => (
                <TableRow key={cat.id}>
                  <TableCell className="font-semibold text-[#0F172A]">
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#475569]">
                        <Tag strokeWidth={1.5} className="w-4 h-4" />
                      </div>
                      <span>{cat.name}</span>
                    </div>
                  </TableCell>

                  <TableCell className="text-[#475569] max-w-md truncate">
                    {cat.description || "—"}
                  </TableCell>

                  <TableCell className="text-center tabular-nums">
                    <Badge variant="neutral">{cat.productCount || 0} SKUs</Badge>
                  </TableCell>

                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCategory(cat);
                          setIsModalOpen(true);
                        }}
                        title="Edit category"
                        aria-label={`Edit ${cat.name}`}
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC] rounded-lg transition-colors cursor-pointer"
                      >
                        <Edit2 strokeWidth={1.5} className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingCategory(cat)}
                        title="Delete category"
                        aria-label={`Delete ${cat.name}`}
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#475569] hover:text-[#DC2626] hover:bg-[#FEE2E2]/60 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 strokeWidth={1.5} className="w-4 h-4" />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Category Modal */}
      <CategoryModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingCategory(null);
        }}
        onSubmit={handleCreateOrUpdate}
        initialCategory={editingCategory}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deletingCategory)}
        onClose={() => setDeletingCategory(null)}
        title="Delete Category"
        size="sm"
      >
        <div className="text-center space-y-4">
          <div className="mx-auto h-12 w-12 rounded-full bg-[#FEE2E2] flex items-center justify-center text-[#DC2626]">
            <Trash2 strokeWidth={1.5} className="w-6 h-6" />
          </div>
          {deletingCategory && (
            <p className="text-sm text-[#475569]">
              Are you sure you want to delete{" "}
              <strong className="text-[#0F172A]">{deletingCategory.name}</strong>?
              {deletingCategory.productCount && deletingCategory.productCount > 0 ? (
                <span className="block mt-2 text-[#9A3412] font-semibold">
                  Warning: {deletingCategory.productCount} products are linked to this category.
                </span>
              ) : null}
            </p>
          )}
          <div className="flex items-center gap-3 pt-2">
            <Button
              variant="outline"
              size="md"
              className="flex-1"
              onClick={() => setDeletingCategory(null)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="md"
              className="flex-1"
              onClick={handleDeleteConfirm}
            >
              Delete Category
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
