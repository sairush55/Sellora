"use client";

import React, { useState, useEffect } from "react";
import { useShop } from "@/hooks/useShop";
import { supplierService } from "@/services/supplierService";
import { productService } from "@/services/productService";
import { Supplier, SupplierInput } from "@/types/inventory";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/ui/PageHeader";
import { Modal } from "@/components/ui/Modal";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/Table";
import { SupplierModal } from "@/components/inventory/SupplierModal";
import {
  Truck,
  Search,
  Plus,
  Edit2,
  Trash2,
  Phone,
  Mail,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";

export default function SuppliersPage() {
  const { shop } = useShop();
  const shopId = shop.id;

  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [deletingSupplier, setDeletingSupplier] = useState<Supplier | null>(null);
  const [feedback, setFeedback] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const loadData = () => {
    const rawSuppliers = supplierService.getSuppliers(shopId);
    const allProducts = productService.getProducts(shopId);

    // Compute linked products count per supplier
    const withCounts = rawSuppliers.map((sup) => ({
      ...sup,
      productCount: allProducts.filter((p) => p.supplierId === sup.id).length,
    }));

    setSuppliers(withCounts);
  };

  useEffect(() => {
    loadData();
  }, [shopId]);

  const handleCreateOrUpdate = (data: SupplierInput) => {
    if (editingSupplier) {
      const res = supplierService.updateSupplier(shopId, editingSupplier.id, data);
      if (res.supplier) {
        setFeedback({ message: `Updated supplier "${res.supplier.name}"`, type: "success" });
        loadData();
        return { success: true };
      }
      return { success: false, error: res.error };
    } else {
      const res = supplierService.createSupplier(shopId, data);
      if (res.supplier) {
        setFeedback({ message: `Created supplier "${res.supplier.name}"`, type: "success" });
        loadData();
        return { success: true };
      }
      return { success: false, error: res.error };
    }
  };

  const handleDeleteConfirm = () => {
    if (!deletingSupplier) return;
    const res = supplierService.deleteSupplier(shopId, deletingSupplier.id);
    if (res.success) {
      setFeedback({ message: `Deleted supplier "${deletingSupplier.name}"`, type: "success" });
      setDeletingSupplier(null);
      loadData();
    } else {
      setFeedback({ message: res.error || "Failed to delete", type: "error" });
    }
  };

  const filtered = suppliers.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.phone.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase()) ||
      s.address.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Suppliers & Vendors"
        description="Manage wholesale distributors, lead times, minimum order sizes, and contact details"
        badge={
          <Badge variant="healthy" dot>
            {suppliers.length} Vendors Active
          </Badge>
        }
        actions={
          <>
            <Link href="/inventory/purchases">
              <Button variant="outline" size="sm">
                Purchase Entry
              </Button>
            </Link>
            <Link href="/inventory/products">
              <Button variant="outline" size="sm">
                View Catalog SKUs
              </Button>
            </Link>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setEditingSupplier(null);
                setIsModalOpen(true);
              }}
            >
              <Plus strokeWidth={1.5} className="w-4 h-4" />
              <span>Add Supplier</span>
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
            placeholder="Search vendor name, phone, email, or address..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-11 pl-10 pr-3 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] bg-[#F8FAFC] focus:bg-white focus:outline-none focus:border-[#0F172A]"
          />
        </div>
        <span className="text-xs text-[#475569] hidden sm:inline-block tabular-nums">
          Showing {filtered.length} suppliers
        </span>
      </div>

      {/* Suppliers Table */}
      <div className="surface-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Supplier Name</TableHead>
              <TableHead>Contact &amp; Phone</TableHead>
              <TableHead>Warehouse Address</TableHead>
              <TableHead className="text-center">Lead Time</TableHead>
              <TableHead className="text-center">MOQ</TableHead>
              <TableHead className="text-center">Linked Products</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={7} className="py-12 text-center text-[#475569]">
                  No suppliers found matching your query.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="font-semibold text-[#0F172A]">
                    <div className="flex items-center gap-2.5">
                      <div className="h-9 w-9 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#0F172A] shrink-0">
                        <Truck strokeWidth={1.5} className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="truncate max-w-[180px]">{s.name}</p>
                        {s.notes && (
                          <p className="text-xs text-[#475569] font-normal truncate max-w-[180px]">
                            {s.notes}
                          </p>
                        )}
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="text-[#0F172A]">
                    <div className="flex items-center gap-1.5 text-xs tabular-nums">
                      <Phone strokeWidth={1.5} className="w-3.5 h-3.5 text-[#475569]" />
                      <span>{s.phone}</span>
                    </div>
                    {s.email && (
                      <div className="flex items-center gap-1.5 text-xs text-[#475569] truncate max-w-[160px] mt-0.5">
                        <Mail strokeWidth={1.5} className="w-3.5 h-3.5" />
                        <span>{s.email}</span>
                      </div>
                    )}
                  </TableCell>

                  <TableCell className="text-[#475569] max-w-[200px] truncate">
                    {s.address || "—"}
                  </TableCell>

                  <TableCell className="text-center font-medium tabular-nums">
                    <Badge variant="neutral">
                      {s.leadTime} {s.leadTime === 1 ? "day" : "days"}
                    </Badge>
                  </TableCell>

                  <TableCell className="text-center text-[#0F172A] tabular-nums">
                    {s.minOrderQuantity} units
                  </TableCell>

                  <TableCell className="text-center tabular-nums">
                    <Badge variant="yellow">{s.productCount || 0} SKUs</Badge>
                  </TableCell>

                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSupplier(s);
                          setIsModalOpen(true);
                        }}
                        title="Edit supplier"
                        aria-label={`Edit ${s.name}`}
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC] rounded-lg transition-colors cursor-pointer"
                      >
                        <Edit2 strokeWidth={1.5} className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingSupplier(s)}
                        title="Delete supplier"
                        aria-label={`Delete ${s.name}`}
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

      {/* Supplier Modal */}
      <SupplierModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingSupplier(null);
        }}
        onSubmit={handleCreateOrUpdate}
        initialSupplier={editingSupplier}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deletingSupplier)}
        onClose={() => setDeletingSupplier(null)}
        title="Delete Supplier"
        size="sm"
      >
        <div className="text-center space-y-4">
          <div className="mx-auto h-12 w-12 rounded-full bg-[#FEE2E2] flex items-center justify-center text-[#DC2626]">
            <Trash2 strokeWidth={1.5} className="w-6 h-6" />
          </div>
          {deletingSupplier && (
            <p className="text-sm text-[#475569]">
              Are you sure you want to delete{" "}
              <strong className="text-[#0F172A]">{deletingSupplier.name}</strong>?
              {deletingSupplier.productCount && deletingSupplier.productCount > 0 ? (
                <span className="block mt-2 text-[#9A3412] font-semibold">
                  Note: {deletingSupplier.productCount} products are linked to this vendor.
                </span>
              ) : null}
            </p>
          )}
          <div className="flex items-center gap-3 pt-2">
            <Button
              variant="outline"
              size="md"
              className="flex-1"
              onClick={() => setDeletingSupplier(null)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="md"
              className="flex-1"
              onClick={handleDeleteConfirm}
            >
              Delete Supplier
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
