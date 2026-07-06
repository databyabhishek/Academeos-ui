import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Construction } from 'lucide-react';

export function ComingSoon() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          <Construction className="h-12 w-12 mx-auto text-muted-foreground" />
          <CardTitle className="text-2xl">Coming Soon</CardTitle>
        </CardHeader>
        <CardContent className="text-center text-muted-foreground">
          <p>This page is under development.</p>
          <p className="text-sm">We're working on it. Check back later!</p>
        </CardContent>
      </Card>
    </div>
  );
}   