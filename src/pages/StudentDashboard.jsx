import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { GraduationCap } from 'lucide-react';

export function StudentDashboard() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          <GraduationCap className="h-12 w-12 mx-auto text-muted-foreground" />
          <CardTitle className="text-2xl">Student Dashboard</CardTitle>
        </CardHeader>
        <CardContent className="text-center text-muted-foreground">
          <p>Welcome to your student portal.</p>
          <p className="text-sm">This page is under development. Check back soon!</p>
        </CardContent>
      </Card>
    </div>
  );
}