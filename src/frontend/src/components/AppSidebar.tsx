import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  FileText,
  LogIn,
  LogOut,
  Printer,
  User,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useUserName } from "../hooks/useQueries";

interface AppSidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  collapsed: boolean;
  onToggle: () => void;
}

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: BarChart3 },
  { id: "enquiries", label: "Enquiries", icon: FileText },
  { id: "printFormats", label: "Print Formats", icon: Printer },
];

export default function AppSidebar({
  currentPage,
  onNavigate,
  collapsed,
  onToggle,
}: AppSidebarProps) {
  const { login, clear, identity, isLoggingIn } = useInternetIdentity();
  const { actor } = useActor();
  const userName = useUserName();
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileName, setProfileName] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const principal = identity?.getPrincipal().toString();

  const handleOpenProfile = () => {
    setProfileName(userName.endsWith("...") ? "" : userName);
    setProfileOpen(true);
  };

  const handleSaveProfile = async () => {
    if (!actor || !profileName.trim()) return;
    setSavingProfile(true);
    try {
      await actor.saveCallerUserProfile({ name: profileName.trim() });
      toast.success("Profile name saved");
      setProfileOpen(false);
    } catch {
      toast.error("Failed to save profile");
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <>
      <aside
        className={cn(
          "no-print flex flex-col h-full transition-all duration-300 ease-in-out",
          collapsed ? "w-16" : "w-60",
        )}
        style={{ background: "oklch(var(--sidebar))" }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-3 py-4 border-b"
          style={{ borderColor: "oklch(var(--sidebar-border))" }}
        >
          <div
            className={cn(
              "flex items-center gap-2 min-w-0 transition-all duration-300",
              collapsed && "justify-center w-full",
            )}
          >
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
              <BarChart3 size={15} className="text-white" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="text-sm font-bold text-sidebar-foreground tracking-wide truncate">
                  EQM
                </p>
                <p
                  className="text-xs truncate"
                  style={{ color: "oklch(var(--sidebar-foreground) / 0.45)" }}
                >
                  Enquiry Manager
                </p>
              </div>
            )}
          </div>
          {!collapsed && (
            <button
              type="button"
              onClick={onToggle}
              data-ocid="sidebar.toggle"
              className="p-1.5 rounded-lg hover:bg-sidebar-accent transition-colors flex-shrink-0"
              style={{ color: "oklch(var(--sidebar-foreground) / 0.5)" }}
              title="Collapse sidebar"
            >
              <ChevronLeft size={15} />
            </button>
          )}
          {collapsed && (
            <button
              type="button"
              onClick={onToggle}
              data-ocid="sidebar.expand_button"
              className="hidden md:flex items-center justify-center w-full p-1.5 rounded-lg hover:bg-sidebar-accent transition-colors"
              style={{ color: "oklch(var(--sidebar-foreground) / 0.5)" }}
              title="Expand sidebar"
            >
              <ChevronRight size={15} />
            </button>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2 py-3 space-y-0.5">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              type="button"
              key={id}
              data-ocid={`nav.${id}.link`}
              onClick={() => onNavigate(id)}
              className={cn(
                "sidebar-nav-item w-full",
                currentPage === id && "active",
                collapsed && "justify-center px-2",
              )}
              title={collapsed ? label : undefined}
            >
              <Icon size={17} className="flex-shrink-0" />
              {!collapsed && <span className="truncate">{label}</span>}
            </button>
          ))}
        </nav>

        {/* Divider */}
        <div
          className="mx-3 h-px"
          style={{ background: "oklch(var(--sidebar-border))" }}
        />

        {/* Bottom: Profile + Auth */}
        <div className="px-2 py-3 space-y-0.5">
          {identity && (
            <button
              type="button"
              data-ocid="sidebar.profile.button"
              onClick={handleOpenProfile}
              className={cn(
                "sidebar-nav-item w-full",
                collapsed && "justify-center px-2",
              )}
              title={collapsed ? "Profile" : undefined}
            >
              <User size={17} className="flex-shrink-0" />
              {!collapsed && (
                <span className="truncate">
                  {userName.endsWith("...") ? "Set Profile Name" : userName}
                </span>
              )}
            </button>
          )}

          {!identity ? (
            <button
              type="button"
              data-ocid="sidebar.login.button"
              onClick={() => login()}
              disabled={isLoggingIn}
              className={cn(
                "sidebar-nav-item w-full",
                collapsed && "justify-center px-2",
              )}
              title={collapsed ? "Login" : undefined}
            >
              <LogIn size={17} className="flex-shrink-0" />
              {!collapsed && (
                <span>{isLoggingIn ? "Logging in..." : "Login"}</span>
              )}
            </button>
          ) : (
            <button
              type="button"
              data-ocid="sidebar.logout.button"
              onClick={() => clear()}
              className={cn(
                "sidebar-nav-item w-full hover:bg-red-500/20 hover:text-red-400",
                collapsed && "justify-center px-2",
              )}
              title={collapsed ? "Logout" : undefined}
            >
              <LogOut size={17} className="flex-shrink-0" />
              {!collapsed && <span>Logout</span>}
            </button>
          )}
        </div>

        {/* Footer */}
        {!collapsed && (
          <div
            className="px-4 py-3 border-t"
            style={{ borderColor: "oklch(var(--sidebar-border))" }}
          >
            {principal && (
              <p
                className="text-xs truncate mb-1"
                style={{ color: "oklch(var(--sidebar-foreground) / 0.35)" }}
                title={principal}
              >
                {`${principal.slice(0, 10)}...`}
              </p>
            )}
            <p
              className="text-xs"
              style={{ color: "oklch(var(--sidebar-foreground) / 0.35)" }}
            >
              © {new Date().getFullYear()}{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:opacity-70 transition-opacity"
              >
                caffeine.ai
              </a>
            </p>
          </div>
        )}
      </aside>

      {/* Profile Dialog */}
      <Dialog open={profileOpen} onOpenChange={setProfileOpen}>
        <DialogContent data-ocid="sidebar.profile.dialog" className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display">Profile Name</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <p className="text-sm text-muted-foreground">
              Set a display name for audit trail entries instead of showing your
              principal ID.
            </p>
            <div className="space-y-1.5">
              <Label htmlFor="profile-name">Display Name</Label>
              <Input
                id="profile-name"
                data-ocid="sidebar.profile.input"
                placeholder="e.g. Rajesh Kumar"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSaveProfile()}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              data-ocid="sidebar.profile.cancel_button"
              onClick={() => setProfileOpen(false)}
            >
              Cancel
            </Button>
            <Button
              data-ocid="sidebar.profile.save_button"
              onClick={handleSaveProfile}
              disabled={savingProfile || !profileName.trim()}
            >
              {savingProfile ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
