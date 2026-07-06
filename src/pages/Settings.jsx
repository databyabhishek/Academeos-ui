import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { CreditCard, Zap, Users, Clock } from "lucide-react";

export function Settings() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Settings</h1>

      {/* Billing Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" /> Subscription & Billing
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b pb-4">
            <div>
              <p className="font-medium">Pro Plan</p>
              <p className="text-sm text-muted-foreground">Up to 500 active students</p>
            </div>
            <Badge className="bg-green-100 text-green-800">Active</Badge>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b pb-4">
            <div>
              <p className="font-medium">Next Billing Date</p>
              <p className="text-sm text-muted-foreground">July 15, 2026</p>
            </div>
            <Button variant="outline" size="sm">Manage Payment</Button>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm"><Zap className="h-4 w-4 mr-1" /> Upgrade</Button>
            <Button variant="ghost" size="sm" className="text-red-600">Cancel</Button>
          </div>
        </CardContent>
      </Card>

      {/* Additional Settings Mock */}
      <Card>
        <CardHeader>
          <CardTitle>Institute Profile</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Logo, name, address, contact details – UI ready.
        </CardContent>
      </Card>
    </div>
  );
}