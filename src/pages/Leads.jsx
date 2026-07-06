import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { mockLeads } from "../lib/mockData";
import { Phone, Mail } from "lucide-react";

const statusColors = {
  New: "default",
  Contacted: "secondary",
  Qualified: "default",
  Converted: "default",
};

export function Leads() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Lead Management</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {mockLeads.map((lead) => (
          <Card key={lead.id}>
            <CardHeader>
              <CardTitle className="text-base">{lead.name}</CardTitle>
              <Badge variant={statusColors[lead.status] || "outline"}>{lead.status}</Badge>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p className="flex items-center gap-2"><Phone className="h-3 w-3" /> {lead.contact}</p>
              <p className="text-muted-foreground">{lead.interest}</p>
              <p className="text-xs text-muted-foreground">Source: {lead.source}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}