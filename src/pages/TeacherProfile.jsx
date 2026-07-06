import { useParams, Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Skeleton } from '../components/ui/skeleton';
import { Badge } from '../components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Separator } from '../components/ui/separator';
import {
  User,
  Mail,
  Phone,
  Calendar,
  Briefcase,
  GraduationCap,
  Clock,
  BookOpen,
  Layers,
  ArrowLeft,
} from 'lucide-react';
import { useTeacher, useTeacherSubjects, useTeacherBatches } from '../hooks/useStaff';
import { useAuthStore } from '../store/authStore';

export function TeacherProfile() {
  const { id } = useParams();
  const profile = useAuthStore((state) => state.profile);
  const isAdmin = profile?.role === 'institute_admin';

  const { data: teacher, isLoading: teacherLoading } = useTeacher(id);
  const { data: subjects = [], isLoading: subjectsLoading } = useTeacherSubjects(id);
  const { data: batches = [], isLoading: batchesLoading } = useTeacherBatches(id);

  const isLoading = teacherLoading || subjectsLoading || batchesLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton className="h-64 md:col-span-1" />
          <Skeleton className="h-64 md:col-span-2" />
        </div>
      </div>
    );
  }

  if (!teacher) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold">Teacher not found</h2>
        <p className="text-muted-foreground">The teacher profile does not exist.</p>
        <Link to="/teachers" className="text-primary hover:underline mt-4 inline-block">
          Back to Teachers
        </Link>
      </div>
    );
  }

  const getStatusBadge = (status) => {
    const variants = {
      Active: 'default',
      Inactive: 'secondary',
      'On Leave': 'outline',
      Terminated: 'destructive',
    };
    return variants[status] || 'default';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/teachers">
          <Button variant="outline" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <h1 className="text-3xl font-bold tracking-tight">Teacher Profile</h1>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {/* Profile Card */}
        <Card className="md:col-span-1">
          <CardHeader className="text-center">
            <Avatar className="h-24 w-24 mx-auto">
              <AvatarImage src={teacher.profile_photo} alt={teacher.full_name} />
              <AvatarFallback className="text-4xl">{teacher.full_name?.charAt(0) || 'T'}</AvatarFallback>
            </Avatar>
            <CardTitle className="mt-2">{teacher.full_name}</CardTitle>
            <p className="text-sm text-muted-foreground">{teacher.employee_code}</p>
            <Badge variant={getStatusBadge(teacher.employment_status)}>{teacher.employment_status}</Badge>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <Briefcase className="h-4 w-4 text-muted-foreground" />
              <span>{teacher.designation}</span>
            </div>
            {teacher.email && (
              <div className="flex items-center gap-2 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{teacher.email}</span>
              </div>
            )}
            {teacher.phone && (
              <div className="flex items-center gap-2 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{teacher.phone}</span>
              </div>
            )}
            {teacher.joining_date && (
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>Joined: {new Date(teacher.joining_date).toLocaleDateString()}</span>
              </div>
            )}
            {teacher.qualification && (
              <div className="flex items-center gap-2 text-sm">
                <GraduationCap className="h-4 w-4 text-muted-foreground" />
                <span>{teacher.qualification}</span>
              </div>
            )}
            {teacher.experience && (
              <div className="flex items-center gap-2 text-sm">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span>Experience: {teacher.experience}</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Details */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Assigned Subjects & Batches</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="text-sm font-medium mb-2">Subjects</h4>
              {subjects.length === 0 ? (
                <p className="text-sm text-muted-foreground">No subjects assigned.</p>
              ) : (
                <ul className="space-y-1">
                  {subjects.map((s) => (
                    <li key={s.id} className="text-sm flex items-center gap-2">
                      <BookOpen className="h-3 w-3 text-muted-foreground" />
                      <span>{s.subject_id} – {s.batch_id}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <Separator />

            <div>
              <h4 className="text-sm font-medium mb-2">Batches</h4>
              {batches.length === 0 ? (
                <p className="text-sm text-muted-foreground">No batches assigned.</p>
              ) : (
                <ul className="space-y-1">
                  {batches.map((batch, idx) => (
                    <li key={idx} className="text-sm flex items-center gap-2">
                      <Layers className="h-3 w-3 text-muted-foreground" />
                      <span>{batch.batch_id}</span>
                      <span className="text-xs text-muted-foreground">
                        ({batch.subjects.join(', ')})
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {isAdmin && (
              <div className="pt-4">
                <Link to={`/teachers/${id}/assign`}>
                  <Button variant="outline" className="gap-2">
                    <BookOpen className="h-4 w-4" /> Manage Assignments
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}