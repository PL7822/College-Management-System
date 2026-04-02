import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus } from "lucide-react";
import { toast } from "sonner";

interface FeeRow {
  id: string;
  student_id: string;
  description: string;
  amount: number;
  paid_amount: number;
  due_date: string | null;
  status: string;
  students: { enrollment_number: string } | null;
}

export default function Fees() {
  const [fees, setFees] = useState<FeeRow[]>([]);
  const [students, setStudents] = useState<{ id: string; enrollment_number: string }[]>([]);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ student_id: "", description: "Tuition Fee", amount: "", paid_amount: "0", due_date: "", status: "pending" });

  async function load() {
    const { data } = await supabase.from("fees").select("*, students(enrollment_number)").order("created_at", { ascending: false });
    setFees((data as unknown as FeeRow[]) ?? []);
    const { data: s } = await supabase.from("students").select("id, enrollment_number");
    setStudents(s ?? []);
  }

  useEffect(() => { load(); }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      student_id: form.student_id,
      description: form.description,
      amount: parseFloat(form.amount),
      paid_amount: parseFloat(form.paid_amount),
      due_date: form.due_date || null,
      status: form.status,
    };

    if (editId) {
      const { error } = await supabase.from("fees").update(payload).eq("id", editId);
      if (error) { toast.error(error.message); return; }
      toast.success("Fee updated");
    } else {
      const { error } = await supabase.from("fees").insert(payload);
      if (error) { toast.error(error.message); return; }
      toast.success("Fee added");
    }
    setOpen(false);
    setEditId(null);
    setForm({ student_id: "", description: "Tuition Fee", amount: "", paid_amount: "0", due_date: "", status: "pending" });
    load();
  }

  function openEdit(fee: FeeRow) {
    setEditId(fee.id);
    setForm({
      student_id: fee.student_id,
      description: fee.description,
      amount: String(fee.amount),
      paid_amount: String(fee.paid_amount),
      due_date: fee.due_date ?? "",
      status: fee.status,
    });
    setOpen(true);
  }

  const statusColor: Record<string, string> = {
    paid: "bg-success/15 text-success border-success/30",
    partial: "bg-warning/15 text-warning border-warning/30",
    pending: "bg-destructive/15 text-destructive border-destructive/30",
  };

  return (
    <DashboardLayout>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold">Fees</h1>
          <p className="text-muted-foreground">Track and manage student fees</p>
        </div>
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setEditId(null); }}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 h-4 w-4" />Add Fee</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{editId ? "Update" : "Add"} Fee</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Student</Label>
                <Select value={form.student_id} onValueChange={(v) => setForm({ ...form, student_id: v })}>
                  <SelectTrigger><SelectValue placeholder="Select student" /></SelectTrigger>
                  <SelectContent>
                    {students.map((s) => (
                      <SelectItem key={s.id} value={s.id}>{s.enrollment_number}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label>Description</Label><Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Total Amount</Label><Input type="number" required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></div>
                <div className="space-y-2"><Label>Paid Amount</Label><Input type="number" value={form.paid_amount} onChange={(e) => setForm({ ...form, paid_amount: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Due Date</Label><Input type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} /></div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="partial">Partial</SelectItem>
                      <SelectItem value="paid">Paid</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button type="submit" className="w-full">{editId ? "Update" : "Add"} Fee</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="glass-card rounded-xl overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Paid</TableHead>
              <TableHead>Balance</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {fees.length === 0 ? (
              <TableRow><TableCell colSpan={8} className="text-center py-8 text-muted-foreground">No fees recorded</TableCell></TableRow>
            ) : fees.map((f) => (
              <TableRow key={f.id}>
                <TableCell className="font-medium">{f.students?.enrollment_number ?? "—"}</TableCell>
                <TableCell>{f.description}</TableCell>
                <TableCell>₹{Number(f.amount).toLocaleString()}</TableCell>
                <TableCell>₹{Number(f.paid_amount).toLocaleString()}</TableCell>
                <TableCell>₹{(Number(f.amount) - Number(f.paid_amount)).toLocaleString()}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={statusColor[f.status] ?? ""}>{f.status}</Badge>
                </TableCell>
                <TableCell>{f.due_date ?? "—"}</TableCell>
                <TableCell>
                  <Button size="sm" variant="ghost" onClick={() => openEdit(f)}>Edit</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </DashboardLayout>
  );
}
