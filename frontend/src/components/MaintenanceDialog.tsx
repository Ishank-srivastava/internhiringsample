import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getMaintenanceHistory, createMaintenanceLog } from "@/api/maintenance";
import type { Equipment, MaintenanceLog } from "@/types";
import { Wrench } from "lucide-react";

interface MaintenanceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  equipment: Equipment | null;
  onMaintenanceAdded: () => void;
}

export function MaintenanceDialog({
  open,
  onOpenChange,
  equipment,
  onMaintenanceAdded,
}: MaintenanceDialogProps) {
  const [logs, setLogs] = useState<MaintenanceLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [maintenanceDate, setMaintenanceDate] = useState("");
  const [notes, setNotes] = useState("");
  const [performedBy, setPerformedBy] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    if (open && equipment) {
      loadHistory();
      resetForm();
    }
  }, [open, equipment]);

  async function loadHistory() {
    if (!equipment) return;
    setLoading(true);
    try {
      const data = await getMaintenanceHistory(equipment.id);
      setLogs(data);
    } catch {
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setShowForm(false);
    setMaintenanceDate(new Date().toISOString().split("T")[0]);
    setNotes("");
    setPerformedBy("");
    setErrors({});
    setApiError("");
  }

  function validate(): boolean {
    const newErrors: Record<string, string> = {};
    if (!maintenanceDate) newErrors.maintenanceDate = "Date is required";
    if (!performedBy.trim())
      newErrors.performedBy = "Performed by is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit() {
    if (!equipment || !validate()) return;
    setSubmitting(true);
    setApiError("");
    try {
      await createMaintenanceLog({
        equipmentId: equipment.id,
        maintenanceDate,
        notes,
        performedBy: performedBy.trim(),
      });
      await loadHistory();
      resetForm();
      onMaintenanceAdded();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      const message =
        error?.response?.data?.message ?? "An unexpected error occurred";
      setApiError(message);
    } finally {
      setSubmitting(false);
    }
  }

  if (!equipment) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wrench className="h-5 w-5" />
            Maintenance History – {equipment.name}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge
                variant={
                  equipment.status === "Active"
                    ? "default"
                    : equipment.status === "Inactive"
                      ? "secondary"
                      : "outline"
                }
              >
                {equipment.status}
              </Badge>
              <span className="text-sm text-muted-foreground">
                Type: {equipment.typeName}
              </span>
            </div>
            {!showForm && (
              <Button size="sm" onClick={() => setShowForm(true)}>
                Log Maintenance
              </Button>
            )}
          </div>

          {showForm && (
            <div className="rounded-lg border p-4 space-y-3">
              <h4 className="font-medium">New Maintenance Record</h4>

              {apiError && (
                <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                  {apiError}
                </div>
              )}

              <div className="grid gap-2">
                <Label htmlFor="maint-date">Maintenance Date</Label>
                <Input
                  id="maint-date"
                  type="date"
                  value={maintenanceDate}
                  onChange={(e) => setMaintenanceDate(e.target.value)}
                />
                {errors.maintenanceDate && (
                  <p className="text-sm text-destructive">
                    {errors.maintenanceDate}
                  </p>
                )}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="maint-performed-by">Performed By</Label>
                <Input
                  id="maint-performed-by"
                  value={performedBy}
                  onChange={(e) => setPerformedBy(e.target.value)}
                  placeholder="Technician name"
                />
                {errors.performedBy && (
                  <p className="text-sm text-destructive">
                    {errors.performedBy}
                  </p>
                )}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="maint-notes">Notes</Label>
                <Textarea
                  id="maint-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Maintenance details..."
                  rows={3}
                />
              </div>

              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={resetForm}
                  disabled={submitting}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={handleSubmit}
                  disabled={submitting}
                >
                  {submitting ? "Saving..." : "Save Record"}
                </Button>
              </div>
            </div>
          )}

          <div>
            <h4 className="font-medium mb-2">History</h4>
            {loading ? (
              <p className="text-sm text-muted-foreground">Loading...</p>
            ) : logs.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No maintenance records found.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Performed By</TableHead>
                    <TableHead>Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {logs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="whitespace-nowrap">
                        {log.maintenanceDate}
                      </TableCell>
                      <TableCell>{log.performedBy}</TableCell>
                      <TableCell className="max-w-[200px] truncate">
                        {log.notes || "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
