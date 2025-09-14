import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export function PlanFAQ() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Frequently Asked Questions</CardTitle>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="faq-1">
            <AccordionTrigger>How long do I have access to the course?</AccordionTrigger>
            <AccordionContent>
              You have lifetime access to the course materials once you subscribe. You can learn at your own pace.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="faq-2">
            <AccordionTrigger>Are there any prerequisites?</AccordionTrigger>
            <AccordionContent>
              Basic computer literacy is recommended. Specific prerequisites are mentioned in the course overview if applicable.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="faq-3">
            <AccordionTrigger>Can I get a refund?</AccordionTrigger>
            <AccordionContent>
              We offer a 30-day money-back guarantee if you&#39;re not satisfied with the course content.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="faq-4">
            <AccordionTrigger>Is there support available?</AccordionTrigger>
            <AccordionContent>
              Yes, we provide community support and direct assistance for any technical questions you may have.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
}
