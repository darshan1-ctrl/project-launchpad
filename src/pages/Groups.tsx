import AppLayout from "@/components/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users } from "lucide-react";

const Groups = () => {
  return (
    <AppLayout title="Study Groups">
      <div className="p-4 space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Users className="h-5 w-5 text-primary" />
              Study Groups
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-sm">
              Collaborate with other students. Coming soon!
            </p>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};

export default Groups;
