import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Menu } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { AmcType, CustomerType, Status } from "./backend.d";
import type { EnquiryRecord } from "./backend.d";
import AppSidebar from "./components/AppSidebar";
import {
  useAllEnquiries,
  useCreateEnquiry,
  useUserName,
} from "./hooks/useQueries";
import Dashboard from "./pages/Dashboard";
import Enquiries from "./pages/Enquiries";
import PrintFormats from "./pages/PrintFormats";

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
});

const SAMPLE_ENQUIRIES: Omit<
  EnquiryRecord,
  "eNo" | "createdAt" | "updatedAt"
>[] = [
  {
    eDate: "2026-01-15",
    companyName: "TechNova Industries Pvt Ltd",
    yesNo: true,
    quotationFor: "Annual Maintenance Contract",
    tcfRequired: true,
    amcType: AmcType.amc,
    customerType: CustomerType.existing,
    qtnNo: "QTN-2026-001",
    sampleDetails: "Air quality monitoring equipment, 12 units",
    qtnAmtINR: 485000,
    qtnDate: "2026-01-18",
    kindAttnTo: "Mr. Rajesh Kumar",
    emailId: "rajesh.kumar@technova.in",
    contactDetails: "+91 98765 43210",
    refCategory: "Direct",
    fuDetails: "Follow-up scheduled for 25-Jan. Customer reviewing quote.",
    kao: "Priya Sharma",
    place: "India/Karnataka/Bangalore/KSPCB",
    location: "Electronic City Phase 2",
    feederName: "Direct Sales",
    status: Status.sent,
  },
  {
    eDate: "2026-01-22",
    companyName: "GreenPath Chemicals Ltd",
    yesNo: true,
    quotationFor: "Stack Emission Monitoring System",
    tcfRequired: false,
    amcType: AmcType.regular,
    customerType: CustomerType.newCustomer,
    qtnNo: "QTN-2026-002",
    sampleDetails: "Continuous Emission Monitoring - 3 stacks",
    qtnAmtINR: 1250000,
    qtnDate: "2026-01-24",
    kindAttnTo: "Ms. Anitha Rao",
    emailId: "anitha@greenpath.com",
    contactDetails: "+91 94455 66778",
    refCategory: "Referral",
    fuDetails: "Technical presentation done. Awaiting board approval.",
    kao: "Suresh Menon",
    place: "India/Tamil Nadu/Chennai/TNPCB",
    location: "Ambattur Industrial Estate",
    feederName: "Channel Partner - South",
    status: Status.approved,
  },
  {
    eDate: "2026-02-03",
    companyName: "Bharat Steel Works",
    yesNo: false,
    quotationFor: "Effluent Treatment Plant Upgrade",
    tcfRequired: true,
    amcType: AmcType.miscellaneous,
    customerType: CustomerType.existing,
    qtnNo: "QTN-2026-003",
    sampleDetails: "ETP capacity upgrade - 500 KLD to 1000 KLD",
    qtnAmtINR: 3200000,
    qtnDate: "2026-02-05",
    kindAttnTo: "Mr. Arun Nair",
    emailId: "arun.nair@bharatsteel.com",
    contactDetails: "+91 99001 12345",
    refCategory: "Existing Customer",
    fuDetails: "Site visit completed. Revising quote based on site conditions.",
    kao: "Deepak Varma",
    place: "India/Maharashtra/Pune/MPCB",
    location: "Bhosari MIDC",
    feederName: "Direct Sales",
    status: Status.followUp,
  },
  {
    eDate: "2026-02-10",
    companyName: "Sunrise Pharma Ltd",
    yesNo: true,
    quotationFor: "Online Water Quality Analyzer",
    tcfRequired: false,
    amcType: AmcType.regular,
    customerType: CustomerType.newCustomer,
    qtnNo: "QTN-2026-004",
    sampleDetails: "pH, DO, COD online analyzers for effluent discharge point",
    qtnAmtINR: 680000,
    qtnDate: "2026-02-12",
    kindAttnTo: "Dr. Meena Krishnan",
    emailId: "meena.k@sunrisepharma.in",
    contactDetails: "+91 88993 44556",
    refCategory: "Trade Show Lead",
    fuDetails: "Demo scheduled next week. High priority client.",
    kao: "Lakshmi Iyer",
    place: "India/Telangana/Hyderabad/TSPCB",
    location: "Genome Valley",
    feederName: "Trade Show - Chemtech 2026",
    status: Status.pending,
  },
  {
    eDate: "2026-02-18",
    companyName: "Metro Construction Corp",
    yesNo: true,
    quotationFor: "Noise & Dust Monitoring Station",
    tcfRequired: true,
    amcType: AmcType.amc,
    customerType: CustomerType.newCustomer,
    qtnNo: "QTN-2026-005",
    sampleDetails: "Mobile dust & noise monitoring for construction site",
    qtnAmtINR: 420000,
    qtnDate: "2026-02-19",
    kindAttnTo: "Mr. Sanjay Patil",
    emailId: "sanjay.p@metroconstruct.com",
    contactDetails: "+91 77654 32100",
    refCategory: "Govt. Tender",
    fuDetails:
      "Quote rejected due to higher price. Revising for re-submission.",
    kao: "Amit Joshi",
    place: "India/Gujarat/Ahmedabad/GPCB",
    location: "SG Highway Corridor",
    feederName: "Govt. Tender Cell",
    status: Status.rejected,
  },
];

function SeedData() {
  const { data: enquiries = [], isLoading } = useAllEnquiries();
  const createMutation = useCreateEnquiry();
  const seededRef = useRef(false);

  useEffect(() => {
    if (isLoading) return;
    if (enquiries.length > 0) return;
    if (seededRef.current) return;
    seededRef.current = true;

    const mutateAsync = createMutation.mutateAsync;
    const seed = async () => {
      try {
        for (let i = 0; i < SAMPLE_ENQUIRIES.length; i++) {
          const s = SAMPLE_ENQUIRIES[i];
          const record: EnquiryRecord = {
            ...s,
            eNo: BigInt(i + 1),
            createdAt: BigInt(Date.now() - (5 - i) * 86400000),
            updatedAt: BigInt(Date.now()),
          };
          await mutateAsync(record);
        }
        toast.success("Sample enquiries loaded");
      } catch {
        // ignore seed errors
      }
    };
    seed();
  }, [isLoading, enquiries.length, createMutation.mutateAsync]);

  return null;
}

const PAGE_TITLES: Record<string, string> = {
  dashboard: "Dashboard",
  enquiries: "Enquiries",
  printFormats: "Print Formats",
};

function AppLayout() {
  const [page, setPage] = useState("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const userName = useUserName();

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Mobile overlay */}
      {mobileSidebarOpen && (
        <div
          role="button"
          tabIndex={0}
          aria-label="Close sidebar"
          className="fixed inset-0 z-20 bg-black/50 md:hidden"
          onClick={() => setMobileSidebarOpen(false)}
          onKeyDown={(e) => e.key === "Escape" && setMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar — mobile: overlay slide-in; desktop: fixed collapsible */}
      <div
        className={`
          no-print fixed md:relative z-30 h-full
          transition-transform duration-300
          ${
            mobileSidebarOpen
              ? "translate-x-0"
              : "-translate-x-full md:translate-x-0"
          }
        `}
      >
        <AppSidebar
          currentPage={page}
          onNavigate={(p) => {
            setPage(p);
            setMobileSidebarOpen(false);
          }}
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed((prev) => !prev)}
        />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top header bar — visible on ALL sizes */}
        <header className="no-print flex items-center gap-3 px-4 py-3 bg-card border-b border-border shadow-xs z-10">
          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(true)}
            data-ocid="sidebar.mobile_menu.button"
            className="md:hidden p-2 rounded-lg hover:bg-accent transition-colors duration-200 text-muted-foreground"
          >
            <Menu size={18} />
          </button>
          {/* Desktop sidebar toggle */}
          <button
            type="button"
            onClick={() => setSidebarCollapsed((prev) => !prev)}
            data-ocid="sidebar.desktop_toggle.button"
            className="hidden md:flex p-2 rounded-lg hover:bg-accent transition-colors duration-200 text-muted-foreground"
          >
            <Menu size={18} />
          </button>

          <div className="flex-1 min-w-0">
            <h1 className="font-display font-bold text-foreground text-base leading-tight">
              {PAGE_TITLES[page] ?? page}
            </h1>
          </div>

          {/* User info */}
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent text-sm">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-foreground font-medium truncate max-w-[140px]">
                {userName}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          {page === "dashboard" && <Dashboard />}
          {page === "enquiries" && <Enquiries />}
          {page === "printFormats" && <PrintFormats />}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SeedData />
      <AppLayout />
      <Toaster richColors position="top-right" />
    </QueryClientProvider>
  );
}
