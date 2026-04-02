import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import StatCard from "@/components/StatCard";
import { supabase } from "@/integrations/supabase/client";
import { Users, BookOpen, DollarSign, TrendingUp } from "lucide-react";

export default function Dashboard() {
  const { role, user } = useAuth();
  const [stats, setStats] = useState({ students: 0, courses: 0, totalFees: 0, paidFees: 0 });

  useEffect(() => {
    async function load() {
      if (role === "admin") {
        const [s, c, f] = await Promise.all([
          supabase.from("students").select("id", { count: "exact", head: true }),
          supabase.from("courses").select("id", { count: "exact", head: true }),
          supabase.from("fees").select("amount, paid_amount"),
        ]);
        const totalFees = f.data?.reduce((acc, r) => acc + Number(r.amount), 0) ?? 0;
        const paidFees = f.data?.reduce((acc, r) => acc + Number(r.paid_amount), 0) ?? 0;
        setStats({ students: s.count ?? 0, courses: c.count ?? 0, totalFees, paidFees });
      } else {
        // Student: get own data
        const { data: student } = await supabase.from("students").select("id").eq("user_id", user?.id ?? "").maybeSingle();
        if (student) {
          const [sc, f] = await Promise.all([
            supabase.from("student_courses").select("id", { count: "exact", head: true }).eq("student_id", student.id),
            supabase.from("fees").select("amount, paid_amount").eq("student_id", student.id),
          ]);
          const totalFees = f.data?.reduce((acc, r) => acc + Number(r.amount), 0) ?? 0;
          const paidFees = f.data?.reduce((acc, r) => acc + Number(r.paid_amount), 0) ?? 0;
          setStats({ students: 0, courses: sc.count ?? 0, totalFees, paidFees });
        }
      }
    }
    load();
  }, [role, user]);

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold">
          {role === "admin" ? "Admin" : "Student"} Dashboard
        </h1>
        <p className="mt-1 text-muted-foreground">
          Welcome back! Here's your overview.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {role === "admin" && (
          <StatCard title="Total Students" value={stats.students} icon={Users} color="primary" />
        )}
        <StatCard title={role === "admin" ? "Total Courses" : "Enrolled Courses"} value={stats.courses} icon={BookOpen} color="accent" />
        <StatCard title="Total Fees" value={`₹${stats.totalFees.toLocaleString()}`} icon={DollarSign} color="warning" />
        <StatCard title="Fees Collected" value={`₹${stats.paidFees.toLocaleString()}`} icon={TrendingUp} color="primary" />
        {role !== "admin" && (
          <StatCard title="Remaining" value={`₹${(stats.totalFees - stats.paidFees).toLocaleString()}`} icon={DollarSign} color="destructive" />
        )}
      </div>
    </DashboardLayout>
  );
}
