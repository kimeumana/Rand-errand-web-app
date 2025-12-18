import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "./StatusBadge";
import { DollarSign, Clock } from "lucide-react";

interface ErrandCardProps {
  id: string;
  title: string;
  description: string;
  status: "pending" | "assigned" | "in-progress" | "completed" | "cancelled";
  estimatedPay: number;
  estimatedTime?: string;
  onClick?: () => void;
}

export function ErrandCard({ 
  id,
  title, 
  description, 
  status, 
  estimatedPay, 
  estimatedTime,
  onClick 
}: ErrandCardProps) {
  return (
    <Card 
      className="cursor-pointer hover:shadow-medium transition-all border-border"
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <h3 className="font-semibold text-foreground text-lg">{title}</h3>
          <StatusBadge status={status} />
        </div>
        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
          {description}
        </p>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1 text-primary font-medium">
            <DollarSign className="h-4 w-4" />
            <span>KSh {estimatedPay.toLocaleString()}</span>
          </div>
          {estimatedTime && (
            <div className="flex items-center gap-1 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>{estimatedTime}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
