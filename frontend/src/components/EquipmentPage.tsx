import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  getEquipment,
  getEquipmentTypes,
  createEquipment,
  updateEquipment,
  deleteEquipment,
} from "@/api/equipment";
import { EquipmentForm } from "./EquipmentForm";
import { MaintenanceDialog } from "./MaintenanceDialog";
import { DeleteConfirmDialog } from "./DeleteConfirmDialog";
import type { Equipment, EquipmentRequest, EquipmentType } from "@/types";
import {
  Plus,
  Pencil,
  Trash2,
  Wrench,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Search,
} from "lucide-react";

const STATUS_VARIANT: Record<string, "default" | "secondary" | "outline"> = {
  Active: "default",
  Inactive: "secondary",
  "Under Maintenance": "outline",
};

export function EquipmentPage() {
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [equipmentTypes, setEquipmentTypes] = useState<EquipmentType[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  // Filters and pagination
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("id");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  // Dialog states
  const [formOpen, setFormOpen] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState<Equipment | null>(
    null
  );
  const [maintenanceOpen, setMaintenanceOpen] = useState(false);
  const [maintenanceEquipment, setMaintenanceEquipment] =
    useState<Equipment | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingEquipment, setDeletingEquipment] =
    useState<Equipment | null>(null);

  const loadEquipment = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = {
        page,
        size,
        sortBy,
        sortDir,
      };
      if (statusFilter && statusFilter !== "all") params.status = statusFilter;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const data = await getEquipment(params);
      setEquipmentList(data.content);
      setTotalPages(data.totalPages);
      setTotalElements(data.totalElements);
    } catch {
      setEquipmentList([]);
    } finally {
      setLoading(false);
    }
  }, [page, size, statusFilter, searchQuery, sortBy, sortDir]);

  useEffect(() => {
    loadEquipment();
  }, [loadEquipment]);

  useEffect(() => {
    getEquipmentTypes().then(setEquipmentTypes).catch(() => {});
  }, []);

  function handleSort(column: string) {
    if (sortBy === column) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(column);
      setSortDir("asc");
    }
    setPage(0);
  }

  function handleStatusFilterChange(value: string) {
    setStatusFilter(value);
    setPage(0);
  }

  function handleSearchChange(value: string) {
    setSearchQuery(value);
    setPage(0);
  }

  function handleAdd() {
    setEditingEquipment(null);
    setFormOpen(true);
  }

  function handleEdit(equipment: Equipment) {
    setEditingEquipment(equipment);
    setFormOpen(true);
  }

  function handleDeleteClick(equipment: Equipment) {
    setDeletingEquipment(equipment);
    setDeleteOpen(true);
  }

  async function handleDeleteConfirm() {
    if (!deletingEquipment) return;
    try {
      await deleteEquipment(deletingEquipment.id);
      setDeleteOpen(false);
      setDeletingEquipment(null);
      loadEquipment();
    } catch {
      // Error handled silently
    }
  }

  function handleMaintenance(equipment: Equipment) {
    setMaintenanceEquipment(equipment);
    setMaintenanceOpen(true);
  }

  async function handleFormSubmit(data: EquipmentRequest) {
    if (editingEquipment) {
      await updateEquipment(editingEquipment.id, data);
    } else {
      await createEquipment(data);
    }
    loadEquipment();
  }

  function SortableHeader({
    column,
    children,
  }: {
    column: string;
    children: React.ReactNode;
  }) {
    return (
      <TableHead>
        <Button
          variant="ghost"
          size="sm"
          className="-ml-3 h-8"
          onClick={() => handleSort(column)}
        >
          {children}
          <ArrowUpDown className="ml-1 h-3 w-3" />
        </Button>
      </TableHead>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Equipment Management</h1>
        <Button onClick={handleAdd}>
          <Plus className="mr-2 h-4 w-4" />
          Add Equipment
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name..."
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={handleStatusFilterChange}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="Active">Active</SelectItem>
            <SelectItem value="Inactive">Inactive</SelectItem>
            <SelectItem value="Under Maintenance">
              Under Maintenance
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <SortableHeader column="id">ID</SortableHeader>
              <SortableHeader column="name">Name</SortableHeader>
              <TableHead>Type</TableHead>
              <SortableHeader column="status">Status</SortableHeader>
              <SortableHeader column="lastCleanedDate">
                Last Cleaned
              </SortableHeader>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  Loading...
                </TableCell>
              </TableRow>
            ) : equipmentList.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center py-8 text-muted-foreground"
                >
                  No equipment found.
                </TableCell>
              </TableRow>
            ) : (
              equipmentList.map((eq) => (
                <TableRow key={eq.id}>
                  <TableCell className="font-medium">{eq.id}</TableCell>
                  <TableCell>{eq.name}</TableCell>
                  <TableCell>{eq.typeName}</TableCell>
                  <TableCell>
                    <Badge variant={STATUS_VARIANT[eq.status] ?? "default"}>
                      {eq.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{eq.lastCleanedDate ?? "—"}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleMaintenance(eq)}
                        title="Maintenance"
                      >
                        <Wrench className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(eq)}
                        title="Edit"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteClick(eq)}
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {totalElements} total record{totalElements !== 1 ? "s" : ""}
        </p>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page + 1} of {Math.max(1, totalPages)}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => p + 1)}
            disabled={page >= totalPages - 1}
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Dialogs */}
      <EquipmentForm
        open={formOpen}
        onOpenChange={setFormOpen}
        equipment={editingEquipment}
        equipmentTypes={equipmentTypes}
        onSubmit={handleFormSubmit}
      />

      <MaintenanceDialog
        open={maintenanceOpen}
        onOpenChange={setMaintenanceOpen}
        equipment={maintenanceEquipment}
        onMaintenanceAdded={loadEquipment}
      />

      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        equipmentName={deletingEquipment?.name ?? ""}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
