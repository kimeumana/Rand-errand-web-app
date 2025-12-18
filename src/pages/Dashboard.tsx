import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatCard } from "@/components/dashboard/StatCard";
import { ErrandCard } from "@/components/errands/ErrandCard";
import { ClipboardList, Users, CheckCircle, DollarSign } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const mockErrands = [
  {
    id: "1",
    title: "Grocery Shopping",
    description: "Need someone to pick up groceries from Carrefour. List of 15 items.",
    status: "pending" as const,
    estimatedPay: 2500,
    estimatedTime: "1-2 hours"
  },
  {
    id: "2",
    title: "Package Delivery",
    description: "Deliver package to downtown Nairobi office by 3 PM today.",
    status: "assigned" as const,
    estimatedPay: 1500,
    estimatedTime: "30 mins"
  },
  {
    id: "3",
    title: "Dog Walking",
    description: "Walk my golden retriever around Karura Forest for 30 minutes.",
    status: "in-progress" as const,
    estimatedPay: 2000,
    estimatedTime: "30 mins"
  },
];

export default function Dashboard() {
  return (
    <DashboardLayout>
      <div className="p-8 space-y-8 animate-fade-in">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Overview of your errand management platform</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Errands"
            value={247}
            icon={ClipboardList}
            trend={{ value: "12% from last month", isPositive: true }}
          />
          <StatCard
            title="Active Doers"
            value={89}
            icon={Users}
            trend={{ value: "8% from last month", isPositive: true }}
          />
          <StatCard
            title="Completed Today"
            value={34}
            icon={CheckCircle}
            description="Great progress!"
          />
          <StatCard
            title="Total Revenue"
            value="KSh 15,000"
            icon={DollarSign}
            trend={{ value: "15% from last month", isPositive: true }}
          />
        </div>

        {/* Recent Errands */}
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-4">Recent Errands</h2>
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="bg-muted">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="pending">Pending</TabsTrigger>
              <TabsTrigger value="active">Active</TabsTrigger>
              <TabsTrigger value="completed">Completed</TabsTrigger>
            </TabsList>
            <TabsContent value="all" className="mt-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                {mockErrands.map((errand) => (
                  <ErrandCard key={errand.id} {...errand} />
                ))}
              </div>
            </TabsContent>
            <TabsContent value="pending" className="mt-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                {mockErrands.filter(e => e.status === "pending").map((errand) => (
                  <ErrandCard key={errand.id} {...errand} />
                ))}
              </div>
            </TabsContent>
            <TabsContent value="active" className="mt-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                {mockErrands.filter(e => e.status === "assigned" || e.status === "in-progress").map((errand) => (
                  <ErrandCard key={errand.id} {...errand} />
                ))}
              </div>
            </TabsContent>
            <TabsContent value="completed" className="mt-6">
              <p className="text-muted-foreground text-center py-8">No completed errands today</p>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </DashboardLayout>
  );
}
