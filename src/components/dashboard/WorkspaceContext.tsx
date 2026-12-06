"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { createClient } from "@/lib/supabase/client";
import { CONSTRUCTION_IMAGES } from "@/lib/constants";
import type {
  Company,
  CostEstimate,
  Expense,
  Material,
  MaterialTransaction,
  Project,
  ProjectActivity,
  Quotation,
  UserProfile,
  Worker,
} from "@/types/constiq";
import { useToast } from "@/components/motion/MotionPrimitives";

interface WorkspaceContextValue {
  loading: boolean;
  userId: string;
  userEmail: string;
  profile: UserProfile | null;
  company: Company | null;
  projects: Project[];
  materials: Material[];
  materialTxs: MaterialTransaction[];
  workforce: Worker[];
  expenses: Expense[];
  quotations: Quotation[];
  estimates: CostEstimate[];
  activities: ProjectActivity[];
  refreshAll: () => Promise<void>;
  seedStarterData: () => Promise<void>;
  createProject: (
    data: Omit<Project, "id" | "user_id" | "company_id" | "created_at" | "updated_at">
  ) => Promise<Project | null>;
  updateProject: (id: string, patch: Partial<Project>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  logProjectActivity: (
    projectId: string,
    action: string,
    detail: string
  ) => Promise<void>;
  createMaterial: (
    data: Omit<Material, "id" | "user_id" | "company_id" | "created_at" | "updated_at">
  ) => Promise<void>;
  updateMaterial: (id: string, patch: Partial<Material>) => Promise<void>;
  deleteMaterial: (id: string) => Promise<void>;
  recordMaterialTransaction: (params: {
    materialId: string;
    projectId: string | null;
    type: "purchase" | "usage";
    quantity: number;
    unitCost: number;
    notes: string;
  }) => Promise<void>;
  createWorker: (
    data: Omit<Worker, "id" | "user_id" | "company_id" | "created_at" | "updated_at">
  ) => Promise<void>;
  updateWorker: (id: string, patch: Partial<Worker>) => Promise<void>;
  deleteWorker: (id: string) => Promise<void>;
  markWorkerAttendance: (
    workerId: string,
    status: "Present" | "Half Day" | "Absent"
  ) => Promise<void>;
  createExpense: (
    data: Omit<Expense, "id" | "user_id" | "company_id" | "created_at" | "updated_at">
  ) => Promise<void>;
  updateExpense: (id: string, patch: Partial<Expense>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  createQuotation: (
    data: Omit<Quotation, "id" | "user_id" | "company_id" | "created_at" | "updated_at">
  ) => Promise<Quotation | null>;
  updateQuotation: (id: string, patch: Partial<Quotation>) => Promise<void>;
  deleteQuotation: (id: string) => Promise<void>;
  saveEstimate: (
    data: Omit<CostEstimate, "id" | "user_id" | "company_id" | "created_at">
  ) => Promise<void>;
  deleteEstimate: (id: string) => Promise<void>;
  updateProfileAndCompany: (params: {
    profilePatch: Partial<UserProfile>;
    companyPatch: Partial<Company>;
  }) => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({
  userId,
  userEmail,
  children,
}: {
  userId: string;
  userEmail: string;
  children: React.ReactNode;
}) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [materialTxs, setMaterialTxs] = useState<MaterialTransaction[]>([]);
  const [workforce, setWorkforce] = useState<Worker[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [estimates, setEstimates] = useState<CostEstimate[]>([]);
  const [activities, setActivities] = useState<ProjectActivity[]>([]);

  const supabase = useMemo(() => createClient(), []);

  const refreshAll = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [
        profRes,
        compRes,
        projRes,
        matRes,
        txRes,
        workRes,
        expRes,
        quoteRes,
        estRes,
        actRes,
      ] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
        supabase.from("companies").select("*").eq("owner_id", userId).maybeSingle(),
        supabase
          .from("projects")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("materials")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("material_transactions")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(50),
        supabase
          .from("workforce")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("expenses")
          .select("*")
          .order("transaction_date", { ascending: false }),
        supabase
          .from("quotations")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("estimates")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("project_activities")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(30),
      ]);

      if (profRes.data) setProfile(profRes.data as UserProfile);
      if (compRes.data) setCompany(compRes.data as Company);
      if (projRes.data) setProjects(projRes.data as Project[]);
      if (matRes.data) setMaterials(matRes.data as Material[]);
      if (txRes.data) setMaterialTxs(txRes.data as MaterialTransaction[]);
      if (workRes.data) setWorkforce(workRes.data as Worker[]);
      if (expRes.data) setExpenses(expRes.data as Expense[]);
      if (quoteRes.data) setQuotations(quoteRes.data as Quotation[]);
      if (estRes.data) setEstimates(estRes.data as CostEstimate[]);
      if (actRes.data) setActivities(actRes.data as ProjectActivity[]);
    } catch (err) {
      toast({
        title: "Database sync warning",
        description:
          err instanceof Error
            ? err.message
            : "Verify Supabase tables and RLS policies are migrated.",
        variant: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [supabase, userId, toast]);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  const companyId = company?.id ?? profile?.company_id ?? null;

  const logProjectActivity = useCallback(
    async (projectId: string, action: string, detail: string) => {
      if (!supabase) return;
      const { data } = await supabase
        .from("project_activities")
        .insert({ user_id: userId, project_id: projectId, action, detail })
        .select("*")
        .single();
      if (data) {
        setActivities((prev) => [data as ProjectActivity, ...prev]);
      }
    },
    [supabase, userId]
  );

  const createProject: WorkspaceContextValue["createProject"] = async (
    payload
  ) => {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from("projects")
      .insert({ ...payload, user_id: userId, company_id: companyId })
      .select("*")
      .single();
    if (error) {
      toast({ title: "Project error", description: error.message, variant: "error" });
      return null;
    }
    const created = data as Project;
    setProjects((prev) => [created, ...prev]);
    await logProjectActivity(
      created.id,
      "Project Created",
      `${created.name} initialized in ${created.location}`
    );
    toast({ title: "Project created", description: created.name, variant: "success" });
    return created;
  };

  const updateProject: WorkspaceContextValue["updateProject"] = async (
    id,
    patch
  ) => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from("projects")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select("*")
      .single();
    if (error) {
      toast({ title: "Update failed", description: error.message, variant: "error" });
      return;
    }
    setProjects((prev) => prev.map((p) => (p.id === id ? (data as Project) : p)));
    await logProjectActivity(
      id,
      "Project Updated",
      `Status: ${(data as Project).status} (${(data as Project).progress}%)`
    );
    toast({ title: "Project updated", variant: "success" });
  };

  const deleteProject: WorkspaceContextValue["deleteProject"] = async (id) => {
    if (!supabase) return;
    const { error } = await supabase.from("projects").delete().eq("id", id);
    if (error) {
      toast({ title: "Delete failed", description: error.message, variant: "error" });
      return;
    }
    setProjects((prev) => prev.filter((p) => p.id !== id));
    toast({ title: "Project deleted", variant: "info" });
  };

  const createMaterial: WorkspaceContextValue["createMaterial"] = async (
    payload
  ) => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from("materials")
      .insert({ ...payload, user_id: userId, company_id: companyId })
      .select("*")
      .single();
    if (error) {
      toast({ title: "Material error", description: error.message, variant: "error" });
      return;
    }
    setMaterials((prev) => [data as Material, ...prev]);
    toast({ title: "Material added to inventory", variant: "success" });
  };

  const updateMaterial: WorkspaceContextValue["updateMaterial"] = async (
    id,
    patch
  ) => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from("materials")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select("*")
      .single();
    if (error) {
      toast({ title: "Update failed", description: error.message, variant: "error" });
      return;
    }
    setMaterials((prev) =>
      prev.map((m) => (m.id === id ? (data as Material) : m))
    );
    toast({ title: "Material updated", variant: "success" });
  };

  const deleteMaterial: WorkspaceContextValue["deleteMaterial"] = async (id) => {
    if (!supabase) return;
    const { error } = await supabase.from("materials").delete().eq("id", id);
    if (error) {
      toast({ title: "Delete failed", description: error.message, variant: "error" });
      return;
    }
    setMaterials((prev) => prev.filter((m) => m.id !== id));
    toast({ title: "Material removed", variant: "info" });
  };

  const recordMaterialTransaction: WorkspaceContextValue["recordMaterialTransaction"] =
    async ({ materialId, projectId, type, quantity, unitCost, notes }) => {
      if (!supabase) return;
      const mat = materials.find((m) => m.id === materialId);
      if (!mat) return;
      const nextQty =
        type === "purchase"
          ? Number(mat.quantity) + quantity
          : Math.max(0, Number(mat.quantity) - quantity);

      const { data: txData, error: txErr } = await supabase
        .from("material_transactions")
        .insert({
          user_id: userId,
          material_id: materialId,
          project_id: projectId,
          type,
          quantity,
          unit_cost: unitCost,
          notes,
        })
        .select("*")
        .single();

      if (txErr) {
        toast({ title: "Transaction error", description: txErr.message, variant: "error" });
        return;
      }

      await updateMaterial(materialId, {
        quantity: nextQty,
        ...(type === "purchase"
          ? { last_purchased_at: new Date().toISOString().slice(0, 10), unit_price: unitCost || mat.unit_price }
          : {}),
      });
      if (txData) {
        setMaterialTxs((prev) => [txData as MaterialTransaction, ...prev]);
      }
    };

  const createWorker: WorkspaceContextValue["createWorker"] = async (payload) => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from("workforce")
      .insert({ ...payload, user_id: userId, company_id: companyId })
      .select("*")
      .single();
    if (error) {
      toast({ title: "Workforce error", description: error.message, variant: "error" });
      return;
    }
    setWorkforce((prev) => [data as Worker, ...prev]);
    toast({ title: "Worker profile added", variant: "success" });
  };

  const updateWorker: WorkspaceContextValue["updateWorker"] = async (
    id,
    patch
  ) => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from("workforce")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select("*")
      .single();
    if (error) {
      toast({ title: "Update failed", description: error.message, variant: "error" });
      return;
    }
    setWorkforce((prev) => prev.map((w) => (w.id === id ? (data as Worker) : w)));
    toast({ title: "Worker updated", variant: "success" });
  };

  const deleteWorker: WorkspaceContextValue["deleteWorker"] = async (id) => {
    if (!supabase) return;
    const { error } = await supabase.from("workforce").delete().eq("id", id);
    if (error) {
      toast({ title: "Delete failed", description: error.message, variant: "error" });
      return;
    }
    setWorkforce((prev) => prev.filter((w) => w.id !== id));
    toast({ title: "Worker removed", variant: "info" });
  };

  const markWorkerAttendance: WorkspaceContextValue["markWorkerAttendance"] =
    async (workerId, status) => {
      if (!supabase) return;
      const worker = workforce.find((w) => w.id === workerId);
      if (!worker) return;
      const today = new Date().toISOString().slice(0, 10);
      const hours = status === "Present" ? 8 : status === "Half Day" ? 4 : 0;

      const { error } = await supabase.from("attendance_logs").insert({
        user_id: userId,
        worker_id: workerId,
        project_id: worker.assigned_project_id,
        log_date: today,
        status,
        hours_worked: hours,
      });

      if (error) {
        toast({ title: "Attendance error", description: error.message, variant: "error" });
        return;
      }

      const nextDays =
        status === "Absent" ? worker.days_worked : worker.days_worked + 1;
      const nextRate =
        status === "Present"
          ? Math.min(100, Math.round((worker.attendance_rate * 4 + 100) / 5))
          : status === "Half Day"
          ? Math.min(100, Math.round((worker.attendance_rate * 4 + 65) / 5))
          : Math.max(0, Math.round((worker.attendance_rate * 4) / 5));

      await updateWorker(workerId, {
        days_worked: nextDays,
        attendance_rate: nextRate,
        last_attendance_date: today,
      });
    };

  const createExpense: WorkspaceContextValue["createExpense"] = async (
    payload
  ) => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from("expenses")
      .insert({ ...payload, user_id: userId, company_id: companyId })
      .select("*")
      .single();
    if (error) {
      toast({ title: "Expense error", description: error.message, variant: "error" });
      return;
    }
    const created = data as Expense;
    setExpenses((prev) => [created, ...prev]);

    if (created.project_id) {
      const targetProj = projects.find((p) => p.id === created.project_id);
      if (targetProj) {
        await updateProject(targetProj.id, {
          spent: Number(targetProj.spent) + Number(created.amount),
        });
      }
    }
    toast({ title: "Expense recorded", variant: "success" });
  };

  const updateExpense: WorkspaceContextValue["updateExpense"] = async (
    id,
    patch
  ) => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from("expenses")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select("*")
      .single();
    if (error) {
      toast({ title: "Update failed", description: error.message, variant: "error" });
      return;
    }
    setExpenses((prev) =>
      prev.map((e) => (e.id === id ? (data as Expense) : e))
    );
    toast({ title: "Expense updated", variant: "success" });
  };

  const deleteExpense: WorkspaceContextValue["deleteExpense"] = async (id) => {
    if (!supabase) return;
    const { error } = await supabase.from("expenses").delete().eq("id", id);
    if (error) {
      toast({ title: "Delete failed", description: error.message, variant: "error" });
      return;
    }
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    toast({ title: "Expense deleted", variant: "info" });
  };

  const createQuotation: WorkspaceContextValue["createQuotation"] = async (
    payload
  ) => {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from("quotations")
      .insert({ ...payload, user_id: userId, company_id: companyId })
      .select("*")
      .single();
    if (error) {
      toast({ title: "Quotation error", description: error.message, variant: "error" });
      return null;
    }
    const created = data as Quotation;
    setQuotations((prev) => [created, ...prev]);
    toast({ title: "Quotation saved", description: created.quote_number, variant: "success" });
    return created;
  };

  const updateQuotation: WorkspaceContextValue["updateQuotation"] = async (
    id,
    patch
  ) => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from("quotations")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select("*")
      .single();
    if (error) {
      toast({ title: "Update failed", description: error.message, variant: "error" });
      return;
    }
    setQuotations((prev) =>
      prev.map((q) => (q.id === id ? (data as Quotation) : q))
    );
    toast({ title: "Quotation updated", variant: "success" });
  };

  const deleteQuotation: WorkspaceContextValue["deleteQuotation"] = async (
    id
  ) => {
    if (!supabase) return;
    const { error } = await supabase.from("quotations").delete().eq("id", id);
    if (error) {
      toast({ title: "Delete failed", description: error.message, variant: "error" });
      return;
    }
    setQuotations((prev) => prev.filter((q) => q.id !== id));
    toast({ title: "Quotation deleted", variant: "info" });
  };

  const saveEstimate: WorkspaceContextValue["saveEstimate"] = async (
    payload
  ) => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from("estimates")
      .insert({ ...payload, user_id: userId, company_id: companyId })
      .select("*")
      .single();
    if (error) {
      toast({ title: "Estimate error", description: error.message, variant: "error" });
      return;
    }
    setEstimates((prev) => [data as CostEstimate, ...prev]);
    toast({ title: "Estimate saved to workspace", variant: "success" });
  };

  const deleteEstimate: WorkspaceContextValue["deleteEstimate"] = async (id) => {
    if (!supabase) return;
    const { error } = await supabase.from("estimates").delete().eq("id", id);
    if (error) {
      toast({ title: "Delete failed", description: error.message, variant: "error" });
      return;
    }
    setEstimates((prev) => prev.filter((e) => e.id !== id));
    toast({ title: "Estimate removed", variant: "info" });
  };

  const updateProfileAndCompany: WorkspaceContextValue["updateProfileAndCompany"] =
    async ({ profilePatch, companyPatch }) => {
      if (!supabase) return;
      if (Object.keys(profilePatch).length > 0) {
        const { data, error } = await supabase
          .from("profiles")
          .update({ ...profilePatch, updated_at: new Date().toISOString() })
          .eq("id", userId)
          .select("*")
          .single();
        if (error) {
          toast({ title: "Profile update failed", description: error.message, variant: "error" });
          return;
        }
        setProfile(data as UserProfile);
      }

      if (company && Object.keys(companyPatch).length > 0) {
        const { data, error } = await supabase
          .from("companies")
          .update({ ...companyPatch, updated_at: new Date().toISOString() })
          .eq("id", company.id)
          .select("*")
          .single();
        if (error) {
          toast({ title: "Company update failed", description: error.message, variant: "error" });
          return;
        }
        setCompany(data as Company);
      }

      toast({ title: "Workspace settings saved", variant: "success" });
    };

  const seedStarterData = async () => {
    if (!supabase) return;
    setLoading(true);
    try {
      const { data: seededProjects } = await supabase
        .from("projects")
        .insert([
          {
            user_id: userId,
            company_id: companyId,
            name: "Meridian Skyline Commercial Tower",
            location: "Chicago Downtown, IL",
            client_name: "Meridian Holdings Corp",
            client_contact: "+1 312-555-0140",
            category: "Commercial High-Rise",
            status: "In Progress",
            progress: 74,
            budget: 4850000,
            spent: 3420000,
            start_date: "2026-02-10",
            end_date: "2027-08-30",
            image_url: CONSTRUCTION_IMAGES.skyscraper,
            description:
              "24-story steel-and-glass commercial headquarters with deep pile foundations and high-efficiency MEP core.",
          },
          {
            user_id: userId,
            company_id: companyId,
            name: "Apex Logistics & Crane Terminal",
            location: "Dallas Industrial Corridor, TX",
            client_name: "Apex Freight Partners",
            client_contact: "+1 214-555-0182",
            category: "Industrial Infrastructure",
            status: "In Progress",
            progress: 58,
            budget: 2600000,
            spent: 1410000,
            start_date: "2026-04-15",
            end_date: "2027-04-15",
            image_url: CONSTRUCTION_IMAGES.towerCrane,
            description:
              "Heavy-load concrete bay terminal with twin tower cranes and reinforced steel racking slabs.",
          },
          {
            user_id: userId,
            company_id: companyId,
            name: "Westgate Earthworks & Interchange",
            location: "Austin Metro, TX",
            client_name: "Metro Civil Authority",
            client_contact: "+1 512-555-0115",
            category: "Civil Infrastructure",
            status: "Completed",
            progress: 100,
            budget: 1450000,
            spent: 1385000,
            start_date: "2025-09-01",
            end_date: "2026-10-20",
            image_url: CONSTRUCTION_IMAGES.jcb,
            description:
              "Site excavation, retaining wall concreting, and storm drainage civil works completed under budget.",
          },
        ])
        .select("*");

      const firstProjId = seededProjects?.[0]?.id ?? null;
      const secondProjId = seededProjects?.[1]?.id ?? null;

      await supabase.from("materials").insert([
        {
          user_id: userId,
          company_id: companyId,
          project_id: firstProjId,
          name: "UltraStruct OPC 53 Cement",
          category: "Cement",
          unit: "Bags",
          quantity: 1850,
          min_stock: 400,
          unit_price: 9.5,
          supplier: "Holcim Bulk Supply",
          supplier_contact: "+1 312-555-0911",
        },
        {
          user_id: userId,
          company_id: companyId,
          project_id: firstProjId,
          name: "Fe-550D TMT Steel Rebar",
          category: "Steel",
          unit: "Tons",
          quantity: 42,
          min_stock: 15,
          unit_price: 820,
          supplier: "Vanguard Steel Mills",
          supplier_contact: "+1 312-555-0744",
        },
        {
          user_id: userId,
          company_id: companyId,
          project_id: secondProjId,
          name: "Kiln Red Masonry Bricks",
          category: "Bricks",
          unit: "Units",
          quantity: 4200,
          min_stock: 8000,
          unit_price: 0.65,
          supplier: "Heartland Clay Works",
          supplier_contact: "+1 214-555-0623",
        },
        {
          user_id: userId,
          company_id: companyId,
          project_id: secondProjId,
          name: "Washed River Sand",
          category: "Sand",
          unit: "cu.ft",
          quantity: 6400,
          min_stock: 1500,
          unit_price: 1.85,
          supplier: "Brazos Aggregates",
          supplier_contact: "+1 214-555-0338",
        },
      ]);

      await supabase.from("workforce").insert([
        {
          user_id: userId,
          company_id: companyId,
          assigned_project_id: firstProjId,
          full_name: "Marcus Vance",
          role: "Lead Structural Engineer",
          phone: "+1 312-555-0244",
          email: "m.vance@constiq-crew.io",
          daily_wage: 420,
          status: "Active",
          days_worked: 48,
          attendance_rate: 98,
        },
        {
          user_id: userId,
          company_id: companyId,
          assigned_project_id: firstProjId,
          full_name: "Elena Rostova",
          role: "Tower Crane Operator",
          phone: "+1 312-555-0288",
          email: "e.rostova@constiq-crew.io",
          daily_wage: 340,
          status: "Active",
          days_worked: 44,
          attendance_rate: 96,
        },
        {
          user_id: userId,
          company_id: companyId,
          assigned_project_id: secondProjId,
          full_name: "David Kowalski",
          role: "Excavator & JCB Operator",
          phone: "+1 214-555-0519",
          email: "d.kowalski@constiq-crew.io",
          daily_wage: 290,
          status: "Active",
          days_worked: 39,
          attendance_rate: 94,
        },
      ]);

      await supabase.from("expenses").insert([
        {
          user_id: userId,
          company_id: companyId,
          project_id: firstProjId,
          title: "Structural Steel Shipment #44",
          category: "Materials",
          amount: 148000,
          transaction_date: "2026-11-18",
          vendor: "Vanguard Steel Mills",
          payment_method: "Wire Transfer",
        },
        {
          user_id: userId,
          company_id: companyId,
          project_id: firstProjId,
          title: "Tower Crane Monthly Lease",
          category: "Equipment & Machinery",
          amount: 46500,
          transaction_date: "2026-11-24",
          vendor: "Liebherr Heavy Rentals",
          payment_method: "Corporate ACH",
        },
        {
          user_id: userId,
          company_id: companyId,
          project_id: secondProjId,
          title: "Foundation Concrete Pour & Pump",
          category: "Subcontractor",
          amount: 82400,
          transaction_date: "2026-12-01",
          vendor: "LoneStar ReadyMix",
          payment_method: "Wire Transfer",
        },
      ]);

      if (firstProjId) {
        await supabase.from("project_activities").insert([
          {
            user_id: userId,
            project_id: firstProjId,
            action: "Steel Core Level 18",
            detail: "Structural inspection passed with zero non-conformances.",
          },
          {
            user_id: userId,
            project_id: firstProjId,
            action: "Material Dispatch",
            detail: "1,850 bags OPC 53 cement received at North Gate.",
          },
        ]);
      }

      await refreshAll();
      toast({
        title: "Sample construction data loaded",
        description: "Projects, materials, crew, and expenses saved to your database.",
        variant: "success",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <WorkspaceContext.Provider
      value={{
        loading,
        userId,
        userEmail,
        profile,
        company,
        projects,
        materials,
        materialTxs,
        workforce,
        expenses,
        quotations,
        estimates,
        activities,
        refreshAll,
        seedStarterData,
        createProject,
        updateProject,
        deleteProject,
        logProjectActivity,
        createMaterial,
        updateMaterial,
        deleteMaterial,
        recordMaterialTransaction,
        createWorker,
        updateWorker,
        deleteWorker,
        markWorkerAttendance,
        createExpense,
        updateExpense,
        deleteExpense,
        createQuotation,
        updateQuotation,
        deleteQuotation,
        saveEstimate,
        deleteEstimate,
        updateProfileAndCompany,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace must be used inside WorkspaceProvider");
  }
  return ctx;
}
