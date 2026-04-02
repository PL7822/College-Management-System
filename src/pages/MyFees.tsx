import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import StatCard from "@/components/StatCard";
import { DollarSign, TrendingUp, AlertCircle } from "lucide-react";

interface FeeRow {
  id: string;
  description: string;
  amount: number;
  paid_amount: number;
  due_date: string | null;
  status: string;
}

export default function MyFees() {
  const { user } = useAuth();
  const [fees, setFees] = useState<FeeRow[]>([]);

  useEffect(() => {
    async function load() {
      const { data: student } = await supabase.from("students").select("id").eq("user_id", user?.id ?? "").maybeSingle();
      if (!student) return;
      const { data } = await supabase.from("fees").select("*").eq("student_id", student.id).order("created_at", { ascending: false });
      setFees((data as FeeRow[]) ?? []);
    }
    load();
  }, [user]);

  const total = fees.reduce((a, f) => a + Number(f.amount), 0);
  const paid = fees.reduce((a, f) => a + Number(f.paid_amount), 0);
  const remaining = total - paid;

  const statusColor: Record<string, string> = {
    paid: "bg-success/15 text-success border-success/30",
    partial: "bg-warning/15 text-warning border-warning/30",
    pending: "bg-destructive/15 text-destructive border-destructive/30",
  };

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold">My Fees</h1>
        <p className="text-muted-foreground">View your fee details and payment status</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3 mb-6">
        <StatCard title="Total Fees" value={`₹${total.toLocaleString()}`} icon={DollarSign} color="warning" />
        <StatCard title="Paid" value={`₹${paid.toLocaleString()}`} icon={TrendingUp} color="accent" />
        <StatCard title="Remaining" value={`₹${remaining.toLocaleString()}`} icon={AlertCircle} color="destructive" />
      </div>

      <div className="glass-card rounded-xl overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Description</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Paid</TableHead>
              <TableHead>Balance</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {fees.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No fee records</TableCell></TableRow>
            ) : fees.map((f) => (
              <TableRow key={f.id}>
                <TableCell className="font-medium">{f.description}</TableCell>
                <TableCell>₹{Number(f.amount).toLocaleString()}</TableCell>
                <TableCell>₹{Number(f.paid_amount).toLocaleString()}</TableCell>
                <TableCell>₹{(Number(f.amount) - Number(f.paid_amount)).toLocaleString()}</TableCell>
                <TableCell>{f.due_date ?? "—"}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={statusColor[f.status] ?? ""}>{f.status}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </DashboardLayout>
  );
}
