import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Reports() {
  return (
    <DashboardLayout>
      <div className="p-8 space-y-6 animate-fade-in">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Reports</h1>
          <p className="text-muted-foreground mt-1">Analytics and insights</p>
        </div>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="bg-muted">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="errands">Errands</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="revenue">Revenue</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="shadow-soft border-border">
                <CardHeader>
                  <CardTitle>This Month</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Total Errands</span>
                      <span className="text-2xl font-bold text-foreground">247</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Completed</span>
                      <span className="text-2xl font-bold text-success">189</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">In Progress</span>
                      <span className="text-2xl font-bold text-primary">34</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Pending</span>
                      <span className="text-2xl font-bold text-warning">24</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-soft border-border">
                <CardHeader>
                  <CardTitle>User Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Active Taskers</span>
                      <span className="text-2xl font-bold text-foreground">127</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Active Doers</span>
                      <span className="text-2xl font-bold text-foreground">89</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">New Users</span>
                      <span className="text-2xl font-bold text-success">23</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Avg Rating</span>
                      <span className="text-2xl font-bold text-primary">4.8</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="shadow-soft border-border">
              <CardHeader>
                <CardTitle>Top Performing Doers</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { name: "David Martinez", completed: 156, rating: 5.0 },
                    { name: "Alex Rodriguez", completed: 127, rating: 4.9 },
                    { name: "Jessica Lee", completed: 98, rating: 4.8 },
                    { name: "Lisa Anderson", completed: 73, rating: 4.7 },
                  ].map((doer, index) => (
                    <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">
                          {index + 1}
                        </div>
                        <span className="font-medium text-foreground">{doer.name}</span>
                      </div>
                      <div className="flex items-center gap-6 text-sm">
                        <span className="text-muted-foreground">
                          {doer.completed} completed
                        </span>
                        <span className="text-primary font-semibold">
                          ★ {doer.rating}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="errands" className="mt-6">
            <Card className="shadow-soft border-border">
              <CardHeader>
                <CardTitle>Errand Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Detailed errand analytics coming soon...</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users" className="mt-6">
            <Card className="shadow-soft border-border">
              <CardHeader>
                <CardTitle>User Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">User growth and engagement metrics coming soon...</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="revenue" className="mt-6">
            <Card className="shadow-soft border-border">
              <CardHeader>
                <CardTitle>Revenue Reports</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Financial analytics and revenue tracking coming soon...</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
