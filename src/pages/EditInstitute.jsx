import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function EditInstitute() {
  const { id } = useParams();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/super-admin/institutes">
          <Button variant="outline" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <h1 className="text-2xl font-bold">Edit Institute</h1>
        <span className="text-sm text-muted-foreground">ID: {id}</span>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Edit Institute</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">This page is under construction. Please check back later.</p>
        </CardContent>
      </Card>
    </div>
  );
}