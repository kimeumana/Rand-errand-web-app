import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ErrandCard } from "@/components/errands/ErrandCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Plus, Filter } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const allErrands = [
  {
    id: "1",
    title: "Grocery Shopping at Naivas",
    description: "Nataka mtu wa kunipickia groceries from Naivas Supermarket. List ya items 15 including mboga fresh, maziwa, and vitu za store.",
    status: "pending" as const,
    estimatedPay: 2500,
    estimatedTime: "1-2 hours"
  },
  {
    id: "2",
    title: "Package Delivery CBD",
    description: "Deliver package kwa office ya downtown Nairobi by 3 PM leo. Package ni small na lightweight.",
    status: "assigned" as const,
    estimatedPay: 1500,
    estimatedTime: "30 mins"
  },
  {
    id: "3",
    title: "Dog Walking Karura",
    description: "Walk my golden retriever around Karura Forest for 30 minutes. Mbwa ni very friendly sana.",
    status: "in-progress" as const,
    estimatedPay: 2000,
    estimatedTime: "30 mins"
  },
  {
    id: "4",
    title: "Furniture Assembly",
    description: "Nisaidie ku-assemble bookshelf. All tools ziko. Should take karibu one hour.",
    status: "pending" as const,
    estimatedPay: 4000,
    estimatedTime: "1 hour"
  },
  {
    id: "5",
    title: "Car Wash Westlands",
    description: "Wash na vacuum my sedan. Supplies ziko kwa nyumba yangu Westlands.",
    status: "completed" as const,
    estimatedPay: 3000,
    estimatedTime: "45 mins"
  },
  {
    id: "6",
    title: "Prescription Pickup",
    description: "Pick up dawa from Nairobi Hospital Pharmacy uniletee Kilimani.",
    status: "in-progress" as const,
    estimatedPay: 1200,
    estimatedTime: "20 mins"
  },
];

export default function Errands() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredErrands = allErrands.filter(errand =>
    errand.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    errand.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="p-8 space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Errands</h1>
            <p className="text-muted-foreground mt-1">Manage all errands and assignments</p>
          </div>
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Plus className="h-4 w-4 mr-2" />
            New Errand
          </Button>
        </div>

        {/* Search & Filter */}
        <div className="flex gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search errands..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button variant="outline">
            <Filter className="h-4 w-4 mr-2" />
            Filters
          </Button>
        </div>

        {/* Errands Tabs */}
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="bg-muted">
            <TabsTrigger value="all">All ({filteredErrands.length})</TabsTrigger>
            <TabsTrigger value="open">
              Open ({filteredErrands.filter(e => e.status === "pending").length})
            </TabsTrigger>
            <TabsTrigger value="in-progress">
              In Progress ({filteredErrands.filter(e => e.status === "in-progress" || e.status === "assigned").length})
            </TabsTrigger>
            <TabsTrigger value="completed">
              Completed ({filteredErrands.filter(e => e.status === "completed").length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredErrands.map((errand) => (
                <ErrandCard 
                  key={errand.id} 
                  {...errand} 
                  onClick={() => navigate(`/errands/${errand.id}`)}
                />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="open" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredErrands.filter(e => e.status === "pending").map((errand) => (
                <ErrandCard 
                  key={errand.id} 
                  {...errand} 
                  onClick={() => navigate(`/errands/${errand.id}`)}
                />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="in-progress" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredErrands.filter(e => e.status === "in-progress" || e.status === "assigned").map((errand) => (
                <ErrandCard 
                  key={errand.id} 
                  {...errand} 
                  onClick={() => navigate(`/errands/${errand.id}`)}
                />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="completed" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredErrands.filter(e => e.status === "completed").map((errand) => (
                <ErrandCard 
                  key={errand.id} 
                  {...errand} 
                  onClick={() => navigate(`/errands/${errand.id}`)}
                />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
