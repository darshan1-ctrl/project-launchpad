import AppLayout from "@/components/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Target } from "lucide-react";

const Goals = () => {
  return (
    <AppLayout title="Goals">
      <div className="p-4 space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Target className="h-5 w-5 text-primary" />
              My Goals
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-sm">
              Set and track your study goals. Coming soon!
            </p>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};

export default Goals;
