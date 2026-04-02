import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BookOpen } from "lucide-react";

interface CourseWithMarks {
  id: string;
  internal_marks: number | null;
  external_marks: number | null;
  courses: { name: string; code: string; credits: number; instructor: string | null } | null;
}

export default function MyCourses() {
  const { user } = useAuth();
  const [data, setData] = useState<CourseWithMarks[]>([]);

  useEffect(() => {
    async function load() {
      const { data: student } = await supabase.from("students").select("id").eq("user_id", user?.id ?? "").maybeSingle();
      if (!student) return;
      const { data: sc } = await supabase.from("student_courses").select("*, courses(name, code, credits, instructor)").eq("student_id", student.id);
      setData((sc as unknown as CourseWithMarks[]) ?? []);
    }
    load();
  }, [user]);

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold">My Courses & Marks</h1>
        <p className="text-muted-foreground">View your enrolled courses and marks</p>
      </div>

      {data.length === 0 ? (
        <div className="glass-card rounded-xl p-12 text-center">
          <BookOpen className="mx-auto h-12 w-12 text-muted-foreground/40" />
          <p className="mt-4 text-muted-foreground">No courses enrolled yet</p>
        </div>
      ) : (
        <div className="glass-card rounded-xl overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Course</TableHead>
                <TableHead>Code</TableHead>
                <TableHead>Credits</TableHead>
                <TableHead>Instructor</TableHead>
                <TableHead>Internal</TableHead>
                <TableHead>External</TableHead>
                <TableHead>Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((d) => (
                <TableRow key={d.id}>
                  <TableCell className="font-medium">{d.courses?.name}</TableCell>
                  <TableCell>{d.courses?.code}</TableCell>
                  <TableCell>{d.courses?.credits}</TableCell>
                  <TableCell>{d.courses?.instructor || "—"}</TableCell>
                  <TableCell>{d.internal_marks ?? "—"}</TableCell>
                  <TableCell>{d.external_marks ?? "—"}</TableCell>
                  <TableCell className="font-semibold">
                    {d.internal_marks != null && d.external_marks != null
                      ? Number(d.internal_marks) + Number(d.external_marks)
                      : "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </DashboardLayout>
  );
}
