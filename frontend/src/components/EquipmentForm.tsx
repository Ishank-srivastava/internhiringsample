import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import type { Equipment, EquipmentRequest, EquipmentType } from "@/types";

interface EquipmentFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  equipment: Equipment | null;
  equipmentTypes: EquipmentType[];
  onSubmit: (data: EquipmentRequest) => Promise<void>;
}

const STATUSES = ["Active", "Inactive", "Under Maintenance"];

export function EquipmentForm({
  open,
  onOpenChange,
  equipment,
  equipmentTypes,
  onSubmit,
}: EquipmentFormProps) {
  const [name, setName] = useState("");
  const [typeId, setTypeId] = useState<string>("");
  const [status, setStatus] = useState("Active");
  const [lastCleanedDate, setLastCleanedDate] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");

  const isEditing = equipment !== null;

  useEffect(() => {
    if (open) {
      if (equipment) {
        setName(equipment.name);
        setTypeId(String(equipment.typeId));
        setStatus(equipment.status);
        setLastCleanedDate(equipment.lastCleanedDate ?? "");
      } else {
        setName("");
        setTypeId("");
        setStatus("Active");
        setLastCleanedDate("");
      }
      setErrors({});
      setApiError("");
    }
  }, [open, equipment]);

  function validate(): boolean {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = "Name is required";
    if (!typeId) newErrors.typeId = "Type is required";
    if (!status) newErrors.status = "Status is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit() {
    if (!validate()) return;
    setSubmitting(true);
    setApiError("");
    try {
      await onSubmit({
        name: name.trim(),
        typeId: Number(typeId),
        status,
        lastCleanedDate: lastCleanedDate || null,
      });
      onOpenChange(false);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      const message =
        error?.response?.data?.message ?? "An unexpected error occurred";
      setApiError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Equipment" : "Add Equipment"}
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          {apiError && (
            <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              {apiError}
            </div>
          )}

          <div className="grid gap-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter equipment name"
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name}</p>
            )}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="type">Type</Label>
            <Select value={typeId} onValueChange={setTypeId}>
              <SelectTrigger>
                <SelectValue placeholder="Select a type" />
              </SelectTrigger>
              <SelectContent>
                {equipmentTypes.map((type) => (
                  <SelectItem key={type.id} value={String(type.id)}>
                    {type.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.typeId && (
              <p className="text-sm text-destructive">{errors.typeId}</p>
            )}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="status">Status</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                {STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.status && (
              <p className="text-sm text-destructive">{errors.status}</p>
            )}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="lastCleanedDate">Last Cleaned Date</Label>
            <Input
              id="lastCleanedDate"
              type="date"
              value={lastCleanedDate}
              onChange={(e) => setLastCleanedDate(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={submitting}>
            {submitting ? "Saving..." : isEditing ? "Update" : "Create"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
