import { CheckCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Plan } from "@/lib/validations";

interface PlanModulesProps {
  plan: Plan;
  isSubscribed?: boolean;
  subscription?: {
    progress: Record<string, boolean>;
  };
}

export function PlanModules({ plan, isSubscribed = false, subscription }: PlanModulesProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Course Modules</CardTitle>
        <CardDescription>
          Detailed breakdown of what you&#39;ll learn in each module
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible className="w-full">
          {plan.modules.map((module, index) => (
            <AccordionItem key={module.id} value={module.id}>
              <AccordionTrigger>
                <div className="flex items-center gap-3">
                  <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm font-medium">
{index + 1}
                  </span>
                  <span>{module.title}</span>
                  {isSubscribed && subscription?.progress[module.id] && (
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  )}
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="pl-9">
                  <h4 className="font-medium mb-2">Lessons:</h4>
                  <ul className="space-y-1">
                    {module.lessons.map((lesson, lessonIndex) => (
                      <li key={lessonIndex} className="text-sm text-muted-foreground">
                        • {lesson}
                      </li>
                    ))}
                  </ul>
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
  );
}
