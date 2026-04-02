import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, BookOpen } from "lucide-react";
import { toast } from "sonner";
import type { Tables } from "@/integrations/supabase/types";

export default function Courses() {
  const [courses, setCourses] = useState<Tables<"courses">[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", code: "", department: "", credits: "3", description: "", instructor: "" });

  async function load() {
    const { data } = await supabase.from("courses").select("*").order("created_at", { ascending: false });
    setCourses(data ?? []);
  }

  useEffect(() => { load(); }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from("courses").insert({
      name: form.name,
      code: form.code,
      department: form.department,
      credits: parseInt(form.credits),
      description: form.description,
      instructor: form.instructor,
    });
    if (error) { toast.error(error.message); return; }
    toast.success("Course added");
    setOpen(false);
    setForm({ name: "", code: "", department: "", credits: "3", description: "", instructor: "" });
    load();
  }

  return (
    <DashboardLayout>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold">Courses</h1>
          <p className="text-muted-foreground">Manage course catalog</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 h-4 w-4" />Add Course</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add New Course</DialogTitle></DialogHeader>
            <form onSubmit={handleAdd} className="space-y-4">
              <div className="space-y-2"><Label>Course Name</Label><Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Code</Label><Input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} /></div>
                <div className="space-y-2"><Label>Credits</Label><Input type="number" min="1" value={form.credits} onChange={(e) => setForm({ ...form, credits: e.target.value })} /></div>
              </div>
              <div className="space-y-2"><Label>Department</Label><Input required value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} /></div>
              <div className="space-y-2"><Label>Instructor</Label><Input value={form.instructor} onChange={(e) => setForm({ ...form, instructor: e.target.value })} /></div>
              <div className="space-y-2"><Label>Description</Label><Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
              <Button type="submit" className="w-full">Add Course</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {courses.length === 0 ? (
          <p className="col-span-full text-center py-12 text-muted-foreground">No courses yet</p>
        ) : courses.map((c) => (
          <div key={c.id} className="glass-card rounded-xl p-5 animate-fade-in">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-primary/10 p-2"><BookOpen className="h-5 w-5 text-primary" /></div>
              <div className="flex-1 min-w-0">
                <h3 className="font-display font-semibold truncate">{c.name}</h3>
                <p className="text-sm text-muted-foreground">{c.code} · {c.credits} credits</p>
              </div>
            </div>
            <div className="mt-3 space-y-1 text-sm">
              <p><span className="text-muted-foreground">Dept:</span> {c.department}</p>
              {c.instructor && <p><span className="text-muted-foreground">Instructor:</span> {c.instructor}</p>}
              {c.description && <p className="text-muted-foreground text-xs mt-2 line-clamp-2">{c.description}</p>}
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
