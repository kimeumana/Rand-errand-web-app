import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail, Phone, MapPin, Search, Star } from "lucide-react";

const doers = [
  {
    id: "1",
    name: "Alex Rodriguez",
    email: "alex.r@email.com",
    phone: "(555) 987-6543",
    location: "New York, NY",
    completedErrands: 127,
    rating: 4.9,
    activeErrands: 2,
    status: "available" as const
  },
  {
    id: "2",
    name: "Jessica Lee",
    email: "jess.lee@email.com",
    phone: "(555) 876-5432",
    location: "Los Angeles, CA",
    completedErrands: 98,
    rating: 4.8,
    activeErrands: 1,
    status: "busy" as const
  },
  {
    id: "3",
    name: "David Martinez",
    email: "d.martinez@email.com",
    phone: "(555) 765-4321",
    location: "Chicago, IL",
    completedErrands: 156,
    rating: 5.0,
    activeErrands: 3,
    status: "busy" as const
  },
  {
    id: "4",
    name: "Lisa Anderson",
    email: "lisa.a@email.com",
    phone: "(555) 654-3210",
    location: "Houston, TX",
    completedErrands: 73,
    rating: 4.7,
    activeErrands: 0,
    status: "available" as const
  },
];

export default function Doers() {
  return (
    <DashboardLayout>
      <div className="p-8 space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Doers</h1>
            <p className="text-muted-foreground mt-1">People completing errands</p>
          </div>
        </div>

        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search doers..." className="pl-10" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {doers.map((doer) => (
            <Card key={doer.id} className="shadow-soft border-border">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <Avatar className="h-16 w-16">
                    <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                      {doer.name.split(" ").map(n => n[0]).join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-semibold text-lg text-foreground">{doer.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge 
                            variant="outline" 
                            className={doer.status === "available" ? "bg-success/10 text-success border-success/20" : "bg-warning/10 text-warning border-warning/20"}
                          >
                            {doer.status === "available" ? "Available" : "Busy"}
                          </Badge>
                          <div className="flex items-center gap-1 text-sm">
                            <Star className="h-4 w-4 fill-primary text-primary" />
                            <span className="font-medium">{doer.rating}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-2 text-sm mb-4">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Mail className="h-4 w-4" />
                        <span>{doer.email}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Phone className="h-4 w-4" />
                        <span>{doer.phone}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        <span>{doer.location}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-6 text-sm mb-4">
                      <div>
                        <p className="text-muted-foreground">Completed</p>
                        <p className="text-lg font-semibold text-foreground">{doer.completedErrands}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Active</p>
                        <p className="text-lg font-semibold text-primary">{doer.activeErrands}</p>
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
