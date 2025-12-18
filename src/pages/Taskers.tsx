import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail, Phone, MapPin, Search } from "lucide-react";

const taskers = [
  {
    id: "1",
    name: "Sarah Johnson",
    email: "sarah.j@email.com",
    phone: "(555) 123-4567",
    location: "New York, NY",
    totalErrands: 45,
    activeErrands: 3,
    status: "active" as const
  },
  {
    id: "2",
    name: "Michael Chen",
    email: "m.chen@email.com",
    phone: "(555) 234-5678",
    location: "Los Angeles, CA",
    totalErrands: 32,
    activeErrands: 2,
    status: "active" as const
  },
  {
    id: "3",
    name: "Emily Davis",
    email: "emily.d@email.com",
    phone: "(555) 345-6789",
    location: "Chicago, IL",
    totalErrands: 28,
    activeErrands: 1,
    status: "active" as const
  },
  {
    id: "4",
    name: "James Wilson",
    email: "j.wilson@email.com",
    phone: "(555) 456-7890",
    location: "Houston, TX",
    totalErrands: 19,
    activeErrands: 0,
    status: "inactive" as const
  },
];

export default function Taskers() {
  return (
    <DashboardLayout>
      <div className="p-8 space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Taskers</h1>
            <p className="text-muted-foreground mt-1">People posting errands</p>
          </div>
        </div>

        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search taskers..." className="pl-10" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {taskers.map((tasker) => (
            <Card key={tasker.id} className="shadow-soft border-border">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <Avatar className="h-16 w-16">
                    <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                      {tasker.name.split(" ").map(n => n[0]).join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-semibold text-lg text-foreground">{tasker.name}</h3>
                        <Badge 
                          variant="outline" 
                          className={tasker.status === "active" ? "bg-success/10 text-success border-success/20" : "bg-muted text-muted-foreground"}
                        >
                          {tasker.status === "active" ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="space-y-2 text-sm mb-4">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Mail className="h-4 w-4" />
                        <span>{tasker.email}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Phone className="h-4 w-4" />
                        <span>{tasker.phone}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        <span>{tasker.location}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-6 text-sm mb-4">
                      <div>
                        <p className="text-muted-foreground">Total Errands</p>
                        <p className="text-lg font-semibold text-foreground">{tasker.totalErrands}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Active</p>
                        <p className="text-lg font-semibold text-primary">{tasker.activeErrands}</p>
                      </div>
                    </div>

                    <Button variant="outline" className="w-full">
                      View Profile
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
