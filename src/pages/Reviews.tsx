import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Star } from "lucide-react";

const reviews = [
  {
    id: "1",
    taskerName: "Sarah Johnson",
    doerName: "Alex Rodriguez",
    errandTitle: "Grocery Shopping",
    rating: 5,
    comment: "Alex was fantastic! Got everything on my list and even called to confirm a substitution. Highly recommend!",
    date: "2 hours ago"
  },
  {
    id: "2",
    taskerName: "Michael Chen",
    doerName: "Jessica Lee",
    errandTitle: "Package Delivery",
    rating: 4,
    comment: "Good service, package arrived on time. Would have been 5 stars if she had sent a photo confirmation.",
    date: "5 hours ago"
  },
  {
    id: "3",
    taskerName: "Emily Davis",
    doerName: "David Martinez",
    errandTitle: "Dog Walking",
    rating: 5,
    comment: "My dog absolutely loved David! He sent me photos during the walk and my pup came home tired and happy.",
    date: "1 day ago"
  },
  {
    id: "4",
    taskerName: "James Wilson",
    doerName: "Lisa Anderson",
    errandTitle: "Furniture Assembly",
    rating: 5,
    comment: "Lisa was professional and efficient. The bookshelf looks great and she cleaned up all the packaging.",
    date: "2 days ago"
  },
  {
    id: "5",
    taskerName: "Sarah Johnson",
    doerName: "David Martinez",
    errandTitle: "Car Wash",
    rating: 4,
    comment: "Car looks good, interior could have been vacuumed a bit more thoroughly but overall satisfied.",
    date: "3 days ago"
  },
];

export default function Reviews() {
  const averageRating = (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1);

  return (
    <DashboardLayout>
      <div className="p-8 space-y-6 animate-fade-in">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Reviews</h1>
          <p className="text-muted-foreground mt-1">Feedback from taskers about doers</p>
        </div>

        <Card className="shadow-soft border-border">
          <CardContent className="p-6">
            <div className="flex items-center gap-8">
              <div className="text-center">
                <div className="text-5xl font-bold text-foreground">{averageRating}</div>
                <div className="flex items-center justify-center gap-1 mt-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star 
                      key={star} 
                      className={`h-5 w-5 ${parseFloat(averageRating) >= star ? "fill-primary text-primary" : "text-muted"}`} 
                    />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground mt-2">Average Rating</p>
              </div>
              <div className="flex-1">
                <p className="text-2xl font-semibold text-foreground">{reviews.length} Reviews</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Based on completed errands
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {reviews.map((review) => (
            <Card key={review.id} className="shadow-soft border-border">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {review.taskerName.split(" ").map(n => n[0]).join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-semibold text-foreground">{review.taskerName}</p>
                        <p className="text-sm text-muted-foreground">
                          reviewed <span className="text-foreground font-medium">{review.doerName}</span> for{" "}
                          <span className="text-primary">{review.errandTitle}</span>
                        </p>
                      </div>
                      <span className="text-sm text-muted-foreground">{review.date}</span>
                    </div>
                    <div className="flex items-center gap-1 mb-3">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star 
                          key={star} 
                          className={`h-4 w-4 ${review.rating >= star ? "fill-primary text-primary" : "text-muted"}`} 
                        />
                      ))}
                    </div>
                    <p className="text-sm text-foreground">{review.comment}</p>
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
