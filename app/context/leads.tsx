import React, { createContext, useContext, useEffect, useMemo, useState, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "./auth";

type LeadStatus = "New" | "Contacted" | "Qualified" | "Proposal" | "Won" | "Lost";

type LeadComment = {
  id: string;
  author: string;
  text: string;
  time: string;
};

type LeadActivity = {
  id: string;
  title: string;
  subtitle: string;
  time: string;
  icon: string;
  color: string;
};

type LeadNotification = {
  id: string;
  title: string;
  message: string;
  time: string;
  icon: string;
  color: string;
  leadId: string;
};

type Lead = {
  id: string;
  name: string;
  subtitle: string;
  amount: string;
  status: LeadStatus;
  badgeColor: string;
  country: string;
  stage: string;
  email?: string;
  phone?: string;
  certification?: string;
  source?: string;
  createdByEmail: string;
  createdByName: string;
  assignedToEmail?: string;
  assignedToName?: string;
  comments: LeadComment[];
  activities: LeadActivity[];
  notifications: LeadNotification[];
};

type LeadInput = {
  name: string;
  email?: string;
  phone?: string;
  country?: string;
  certification?: string;
  source?: string;
  stage: string;
  amount?: string;
};

type ContactsEntry = {
  id: string;
  name: string;
  email: string;
  phone: string;
  leadId: string;
};

type LeadsContextValue = {
  isReady: boolean;
  leads: Lead[];
  availableLeads: Lead[];
  contacts: ContactsEntry[];
  notifications: LeadNotification[];
  addLead: (lead: LeadInput) => Lead;
  updateLead: (id: string, lead: Partial<LeadInput>) => boolean;
  claimLead: (id: string) => boolean;
  assignLead: (id: string, assignedToName: string, assignedToEmail?: string) => boolean;
  addComment: (id: string, text: string) => boolean;
  addActivity: (id: string, title: string, subtitle: string, icon?: string, color?: string) => boolean;
  canAccessLead: (lead: Lead) => boolean;
  canEditLead: (lead: Lead) => boolean;
  canClaimLead: (lead: Lead) => boolean;
  canAssignLead: (lead: Lead) => boolean;
};

const STORAGE_KEY = "hanux_crm_leads_v2";

const initialLeads: Lead[] = [
  {
    id: "1",
    name: "John Smith",
    subtitle: "USA · AWS Certification",
    amount: "$2,500",
    status: "Qualified",
    badgeColor: "#10B981",
    country: "USA",
    stage: "Qualified",
    email: "john@example.com",
    phone: "+1 202 555 0123",
    certification: "AWS Certification",
    source: "Website",
    createdByEmail: "admin@example.com",
    createdByName: "Admin",
    comments: [],
    activities: [
      { id: "a1", title: "Stage update", subtitle: "Moved to Qualified", time: "Today, 10:30 AM", icon: "checkmark-circle", color: "#10B981" },
    ],
    notifications: [],
  },
  {
    id: "2",
    name: "Michael Brown",
    subtitle: "UK · PMP",
    amount: "$1,200",
    status: "Contacted",
    badgeColor: "#2563EB",
    country: "UK",
    stage: "Contacted",
    email: "michael@example.com",
    phone: "+44 7700 900123",
    certification: "PMP",
    source: "Referral",
    createdByEmail: "admin@example.com",
    createdByName: "Admin",
    comments: [],
    activities: [
      { id: "a2", title: "Call logged", subtitle: "15 min discovery call", time: "Today, 9:15 AM", icon: "call", color: "#3B82F6" },
    ],
    notifications: [],
  },
  {
    id: "3",
    name: "Sarah Johnson",
    subtitle: "Australia · CPA",
    amount: "$3,000",
    status: "Proposal",
    badgeColor: "#F59E0B",
    country: "Australia",
    stage: "Proposal",
    email: "sarah@example.com",
    phone: "+61 412 345 678",
    certification: "CPA",
    source: "Instagram",
    createdByEmail: "admin@example.com",
    createdByName: "Admin",
    comments: [],
    activities: [
      { id: "a3", title: "Proposal shared", subtitle: "Pricing details sent", time: "Yesterday, 4:20 PM", icon: "document-text", color: "#F59E0B" },
    ],
    notifications: [],
  },
  {
    id: "4",
    name: "David Wilson",
    subtitle: "USA · ITIL",
    amount: "$1,000",
    status: "New",
    badgeColor: "#6366F1",
    country: "USA",
    stage: "NewContacted",
    email: "david@example.com",
    phone: "+1 415 555 0199",
    certification: "ITIL",
    source: "Facebook",
    createdByEmail: "admin@example.com",
    createdByName: "Admin",
    comments: [],
    activities: [
      { id: "a4", title: "Created", subtitle: "Lead imported into CRM", time: "Yesterday, 2:10 PM", icon: "add-circle", color: "#6366F1" },
    ],
    notifications: [],
  },
  {
    id: "5",
    name: "James Lee",
    subtitle: "UK · Microsoft Azure",
    amount: "$4,500",
    status: "Won",
    badgeColor: "#16A34A",
    country: "UK",
    stage: "Won",
    email: "james@example.com",
    phone: "+44 7700 900456",
    certification: "Microsoft Azure",
    source: "Website",
    createdByEmail: "admin@example.com",
    createdByName: "Admin",
    assignedToEmail: "admin@example.com",
    assignedToName: "Admin",
    comments: [],
    activities: [
      { id: "a5", title: "Closed won", subtitle: "Payment confirmed", time: "12 May, 11:10 AM", icon: "trophy", color: "#16A34A" },
    ],
    notifications: [],
  },
];

const FUNNEL_COLORS: Record<LeadStatus, string> = {
  New: "#6366F1",
  Contacted: "#2563EB",
  Qualified: "#10B981",
  Proposal: "#F59E0B",
  Won: "#16A34A",
  Lost: "#DC2626",
};

const LEADS_STORAGE_KEY = STORAGE_KEY;
const LeadsContext = createContext<LeadsContextValue | undefined>(undefined);

function getLeadStatus(stage: string): LeadStatus {
  if (stage === "NewContacted" || stage === "New") return "New";
  if (stage === "Contacted") return "Contacted";
  if (stage === "Qualified") return "Qualified";
  if (stage === "Proposal") return "Proposal";
  if (stage === "Won") return "Won";
  if (stage === "Lost") return "Lost";
  return "New";
}

function getBadgeColor(status: LeadStatus): string {
  return FUNNEL_COLORS[status];
}

function formatDateTime(date = new Date()) {
  return `${date.toLocaleDateString("en-GB")} ${date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  })}`;
}

function createNotification(leadId: string, title: string, message: string, icon: string, color: string): LeadNotification {
  return {
    id: `${leadId}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title,
    message,
    time: formatDateTime(),
    icon,
    color,
    leadId,
  };
}

function buildSubtitle(country?: string, certification?: string) {
  return `${country || "USA"} · ${certification || "General"}`;
}

function buildContacts(leads: Lead[]): ContactsEntry[] {
  return leads
    .filter((lead) => Boolean(lead.assignedToEmail))
    .map((lead) => ({
      id: lead.id,
      name: lead.name,
      email: lead.email || lead.assignedToEmail || "",
      phone: lead.phone || "",
      leadId: lead.id,
    }))
    .filter((contact) => Boolean(contact.email) || Boolean(contact.phone));
}

export function LeadsProvider({ children }: { children: ReactNode }) {
  const { isReady: isAuthReady, session } = useAuth();
  const [isReady, setIsReady] = useState(false);
  const [allLeads, setAllLeads] = useState<Lead[]>(initialLeads);

  useEffect(() => {
    async function loadLeads() {
      if (!isAuthReady) {
        return;
      }

      try {
        const storedLeads = await AsyncStorage.getItem(LEADS_STORAGE_KEY);
        if (storedLeads) {
          setAllLeads(JSON.parse(storedLeads) as Lead[]);
        } else {
          setAllLeads(initialLeads);
        }
      } catch {
        await AsyncStorage.removeItem(LEADS_STORAGE_KEY);
        setAllLeads(initialLeads);
      } finally {
        setIsReady(true);
      }
    }

    loadLeads();
  }, [isAuthReady]);

  useEffect(() => {
    if (!isReady) {
      return;
    }

    void AsyncStorage.setItem(LEADS_STORAGE_KEY, JSON.stringify(allLeads));
  }, [allLeads, isReady]);

  const visibleLeads = useMemo(() => {
    if (!session?.isAuthenticated) {
      return [];
    }

    if (session.role === "admin") {
      return allLeads;
    }

    return allLeads.filter(
      (lead) => lead.createdByEmail === session.email || lead.assignedToEmail === session.email
    );
  }, [allLeads, session?.email, session?.isAuthenticated, session?.role]);

  const availableLeads = useMemo(() => {
    if (!session?.isAuthenticated) {
      return [];
    }

    if (session.role === "admin") {
      return allLeads.filter((lead) => !lead.assignedToEmail);
    }

    return allLeads.filter(
      (lead) =>
        !lead.assignedToEmail &&
        lead.createdByEmail !== session.email &&
        lead.assignedToEmail !== session.email
    );
  }, [allLeads, session?.email, session?.isAuthenticated, session?.role]);

  const contacts = useMemo(() => {
    if (!session?.isAuthenticated) {
      return [];
    }

    if (session.role === "admin") {
      return buildContacts(allLeads);
    }

    return buildContacts(
      allLeads.filter((lead) => lead.assignedToEmail === session.email)
    );
  }, [allLeads, session?.email, session?.isAuthenticated, session?.role]);

  const notifications = useMemo(() => {
    const visibleLeadIds = new Set(visibleLeads.map((lead) => lead.id));
    return visibleLeads
      .flatMap((lead) => lead.notifications)
      .filter((notification) => visibleLeadIds.has(notification.leadId))
      .sort((left, right) => right.time.localeCompare(left.time));
  }, [visibleLeads]);

  function persistLeads(nextLeads: Lead[]) {
    setAllLeads(nextLeads);
  }

  function mapLeadById(id: string, updater: (lead: Lead) => Lead | null) {
    let didUpdate = false;
    const nextLeads = allLeads.map((lead) => {
      if (lead.id !== id) {
        return lead;
      }

      const updatedLead = updater(lead);
      if (!updatedLead) {
        return lead;
      }

      didUpdate = true;
      return updatedLead;
    });

    if (didUpdate) {
      persistLeads(nextLeads);
    }

    return didUpdate;
  }

  function canAccessLead(lead: Lead) {
    if (!session?.isAuthenticated) {
      return false;
    }

    if (session.role === "admin") {
      return true;
    }

    return lead.createdByEmail === session.email || lead.assignedToEmail === session.email;
  }

  function canEditLead(lead: Lead) {
    return canAccessLead(lead);
  }

  function canClaimLead(lead: Lead) {
    return Boolean(
      session?.isAuthenticated &&
      session.role === "agent" &&
      !lead.assignedToEmail &&
      lead.createdByEmail !== session.email
    );
  }

  function canAssignLead(lead: Lead) {
    return Boolean(session?.isAuthenticated && session.role === "admin" && canAccessLead(lead));
  }

  const addLead = (leadInput: LeadInput) => {
    const status = getLeadStatus(leadInput.stage);
    const amountValue = leadInput.amount ? Number(leadInput.amount) : 0;
    const ownerEmail = session?.email || "admin@example.com";
    const ownerName = session?.displayName || "Admin";
    const isAgent = session?.role === "agent";
    const createdLead: Lead = {
      id: Date.now().toString(),
      name: leadInput.name.trim(),
      subtitle: buildSubtitle(leadInput.country, leadInput.certification),
      amount: `$${amountValue.toLocaleString()}`,
      status,
      badgeColor: getBadgeColor(status),
      country: leadInput.country || "USA",
      stage: leadInput.stage,
      email: leadInput.email,
      phone: leadInput.phone,
      certification: leadInput.certification,
      source: leadInput.source,
      createdByEmail: ownerEmail,
      createdByName: ownerName,
      assignedToEmail: isAgent ? ownerEmail : undefined,
      assignedToName: isAgent ? ownerName : undefined,
      comments: [],
      activities: [
        {
          id: `${Date.now()}-activity`,
          title: "Lead created",
          subtitle: `Created by ${ownerName}`,
          time: formatDateTime(),
          icon: "add-circle",
          color: "#6366F1",
        },
      ],
      notifications: [],
    };

    persistLeads([createdLead, ...allLeads]);
    return createdLead;
  };

  const updateLead = (id: string, leadInput: Partial<LeadInput>) => {
    return mapLeadById(id, (lead) => {
      if (!canEditLead(lead)) {
        return null;
      }

      const nextStage = leadInput.stage ?? lead.stage;
      const nextStatus = getLeadStatus(nextStage);
      const nextAmount = leadInput.amount ? `$${Number(leadInput.amount).toLocaleString()}` : lead.amount;

      return {
        ...lead,
        name: leadInput.name?.trim() || lead.name,
        subtitle: buildSubtitle(leadInput.country || lead.country, leadInput.certification || lead.certification),
        amount: nextAmount,
        status: nextStatus,
        badgeColor: getBadgeColor(nextStatus),
        country: leadInput.country || lead.country,
        stage: nextStage,
        email: leadInput.email ?? lead.email,
        phone: leadInput.phone ?? lead.phone,
        certification: leadInput.certification ?? lead.certification,
        source: leadInput.source ?? lead.source,
      };
    });
  };

  const claimLead = (id: string) => {
    if (!session?.isAuthenticated || session.role !== "agent") {
      return false;
    }

    return mapLeadById(id, (lead) => {
      if (lead.assignedToEmail) {
        return null;
      }

      return {
        ...lead,
        assignedToEmail: session.email,
        assignedToName: session.displayName,
        notifications: [
          createNotification(lead.id, lead.name, `${session.displayName} claimed this lead`, "person-add", "#F59E0B"),
          ...lead.notifications,
        ],
        activities: [
          {
            id: `${lead.id}-claim-${Date.now()}`,
            title: "Lead claimed",
            subtitle: `${session.displayName} claimed the lead`,
            time: formatDateTime(),
            icon: "person-add",
            color: "#F59E0B",
          },
          ...lead.activities,
        ],
      };
    });
  };

  const assignLead = (id: string, assignedToName: string, assignedToEmail?: string) => {
    if (!session?.isAuthenticated || session.role !== "admin") {
      return false;
    }

    return mapLeadById(id, (lead) => {
      const nextAssignedEmail = assignedToEmail?.trim().toLowerCase() || `${assignedToName.trim().toLowerCase().replace(/\s+/g, ".")}@hanux.com`;
      return {
        ...lead,
        assignedToName: assignedToName.trim(),
        assignedToEmail: nextAssignedEmail,
        notifications: [
          createNotification(lead.id, lead.name, `Assigned to ${assignedToName.trim()}`, "person-add", "#F59E0B"),
          ...lead.notifications,
        ],
        activities: [
          {
            id: `${lead.id}-assign-${Date.now()}`,
            title: "Assigned",
            subtitle: `Assigned to ${assignedToName.trim()}`,
            time: formatDateTime(),
            icon: "person-add",
            color: "#F59E0B",
          },
          ...lead.activities,
        ],
      };
    });
  };

  const addComment = (id: string, text: string) => {
    if (!session?.isAuthenticated) {
      return false;
    }

    return mapLeadById(id, (lead) => {
      if (!canAccessLead(lead)) {
        return null;
      }

      const author = session.displayName;
      const comment: LeadComment = {
        id: `${lead.id}-comment-${Date.now()}`,
        author,
        text: text.trim(),
        time: formatDateTime(),
      };

      return {
        ...lead,
        comments: [comment, ...lead.comments],
        notifications: [
          createNotification(lead.id, lead.name, `${author} added a comment`, "chatbubble-ellipses", "#2563EB"),
          ...lead.notifications,
        ],
        activities: [
          {
            id: `${lead.id}-comment-${Date.now()}`,
            title: "Comment added",
            subtitle: `${author}: ${text.trim().slice(0, 48)}`,
            time: formatDateTime(),
            icon: "chatbubble-ellipses",
            color: "#2563EB",
          },
          ...lead.activities,
        ],
      };
    });
  };

  const addActivity = (id: string, title: string, subtitle: string, icon = "pulse-outline", color = "#8F00FF") => {
    if (!session?.isAuthenticated) {
      return false;
    }

    return mapLeadById(id, (lead) => {
      if (!canAccessLead(lead)) {
        return null;
      }

      const activity: LeadActivity = {
        id: `${lead.id}-activity-${Date.now()}`,
        title: title.trim(),
        subtitle: subtitle.trim(),
        time: formatDateTime(),
        icon,
        color,
      };

      return {
        ...lead,
        activities: [activity, ...lead.activities],
        notifications: [
          createNotification(lead.id, lead.name, `${title.trim()} added`, icon, color),
          ...lead.notifications,
        ],
      };
    });
  };

  const value: LeadsContextValue = {
    isReady,
    leads: visibleLeads,
    availableLeads,
    contacts,
    notifications,
    addLead,
    updateLead,
    claimLead,
    assignLead,
    addComment,
    addActivity,
    canAccessLead,
    canEditLead,
    canClaimLead,
    canAssignLead,
  };

  return <LeadsContext.Provider value={value}>{children}</LeadsContext.Provider>;
}

export function useLeads() {
  const context = useContext(LeadsContext);
  if (!context) {
    throw new Error("useLeads must be used inside a LeadsProvider");
  }
  return context;
}
