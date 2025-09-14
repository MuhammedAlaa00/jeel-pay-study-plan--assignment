import { useForm, useFieldArray } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { Plus, X } from "lucide-react";
import { useRtl } from "@/lib/i18n-context";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { TagInput } from "@/components/admin/tag-input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Plan, planSchema } from "@/lib/validations";

interface PlanFormProps {
  plan?: Plan | null;
  onSubmit: (data: Plan) => void;
  isLoading?: boolean;
}

export function PlanForm({ plan, onSubmit, isLoading = false }: PlanFormProps) {
  const t = useTranslations("planForm");
  const { isRtl } = useRtl();

  const form = useForm<Plan>({
    resolver: yupResolver(planSchema),
    defaultValues: plan || {
      title: "",
      slug: "",
      description: "",
      durationWeeks: 1,
      price: null,
      tags: [],
      modules: [
        {
          id: "",
          title: "",
          lessons: [""],
        },
      ],
    },
  });

  const {
    fields: moduleFields,
    append: appendModule,
    remove: removeModule,
  } = useFieldArray({
    control: form.control,
    name: "modules",
  });

  // Helper to slugify a string (fallback if not in utils)
  function slugify(str: string) {
    return str
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
  }

  const handleSubmit = (data: Plan) => {
    // Ensure each module's id is set to a slugified title or a unique id
    const usedIds = new Set<string>();
    data.modules = data.modules.map((mod, idx) => {
      let baseId = mod.title ? slugify(mod.title) : `module-${idx + 1}`;
      let id = baseId;
      let suffix = 1;
      while (usedIds.has(id)) {
        id = `${baseId}-${suffix++}`;
      }
      usedIds.add(id);
      return { ...mod, id };
    });
    onSubmit(data);
  };

  const addModule = () => {
    appendModule({
      id: "",
      title: "",
      lessons: [""],
    });
  };
  const addLesson = (moduleIndex: number) => {
    const currentLessons = form.getValues(`modules.${moduleIndex}.lessons`);
    form.setValue(`modules.${moduleIndex}.lessons`, [...currentLessons, ""]);
  };
  const removeLesson = (moduleIndex: number, lessonIndex: number) => {
    const currentLessons = form.getValues(`modules.${moduleIndex}.lessons`);
    const newLessons = currentLessons.filter(
      (_, index) => index !== lessonIndex
    );
    form.setValue(`modules.${moduleIndex}.lessons`, newLessons);
  };
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('title')}</FormLabel>
                <FormControl>
                  <Input placeholder={t('titlePlaceholder')} {...field} dir={isRtl ? 'rtl' : 'ltr'} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="slug"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('slug')}</FormLabel>
                <FormControl>
                  <Input placeholder={t('slugPlaceholder')} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('description')}</FormLabel>
              <FormControl>
                <Textarea placeholder={t('descriptionPlaceholder')} {...field} dir={isRtl ? 'rtl' : 'ltr'} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="durationWeeks"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('durationWeeks')}</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min="1"
                    {...field}
                    onChange={(e) => {
                      const value = e.target.value;
                      // Only update if it's a valid number or empty (which will be caught by validation)
                      if (value === "" || /^\d+$/.test(value)) {
                        field.onChange(value === "" ? "" : parseInt(value));
                      }
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('price')}</FormLabel>
                <FormControl>
                  <Input
                    type="string"
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    {...field}
                    value={field.value ?? ""}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value === "") {
                        field.onChange(null);
                      } else {
                        const parsed = parseFloat(value);
                        field.onChange(isNaN(parsed) ? null : parsed);
                      }
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="tags"
          render={({ field }) => {
            return (
              <FormItem>
                <FormLabel>{t('tags')}</FormLabel>
                <TagInput
                  defaultValue={
                    Array.isArray(field.value)
                      ? field.value.filter(
                          (tag): tag is string => typeof tag === "string"
                        )
                      : []
                  }
                  onChange={(tags: string[]) => {
                    field.onChange(tags);
                    form.setValue("tags", tags, {
                      shouldValidate: true,
                      shouldDirty: true,
                    });
                  }}
                  placeholder={t('tagsPlaceholder')}
                  maxTags={8}
                />
                <FormMessage />
              </FormItem>
            );
          }}
        />
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium">{t('modules')}</h3>
            <Button type="button" onClick={addModule} size="sm">
              <Plus className={`h-4 w-4 ${isRtl ? 'ml-2' : 'mr-2'}`} />
              {t('addModule')}
            </Button>
          </div>
          {moduleFields.map((module, moduleIndex) => (
            <div key={module.id} className="border rounded-lg p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">{t('moduleNumber', { number: moduleIndex + 1 })}</h4>
                {moduleFields.length > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => removeModule(moduleIndex)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
              <FormField
                control={form.control}
                name={`modules.${moduleIndex}.title`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('moduleTitle')}</FormLabel>
                    <FormControl>
                      <Input placeholder={t('moduleTitlePlaceholder')} {...field} dir={isRtl ? 'rtl' : 'ltr'} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <FormLabel>{t('lessons')}</FormLabel>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => addLesson(moduleIndex)}
                  >
                    <Plus className={`h-4 w-4 ${isRtl ? 'ml-2' : 'mr-2'}`} />
                    {t('addLesson')}
                  </Button>
                </div>
                {form
                  .watch(`modules.${moduleIndex}.lessons`)
                  ?.map((_, lessonIndex) => (
                    <div key={lessonIndex} className="flex gap-2">
                      <FormField
                        control={form.control}
                        name={`modules.${moduleIndex}.lessons.${lessonIndex}`}
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormControl>
                              <Input
                                placeholder={t('lessonNumberPlaceholder', { number: lessonIndex + 1 })}
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      {form.watch(`modules.${moduleIndex}.lessons`)?.length >
                        1 && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removeLesson(moduleIndex, lessonIndex)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
        <Button
          type="submit"
          disabled={isLoading}
          className="w-full cursor-pointer"
        >
          {isLoading ? t('saving') : plan ? t('updatePlan') : t('createPlan')}
        </Button>
      </form>
    </Form>
  );
}
