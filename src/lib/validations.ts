import * as yup from 'yup';

export const planSchema = yup.object({
  title: yup.string().min(3, 'Title must be at least 3 characters').required('Title is required'),
  slug: yup.string()
    .min(3, 'Slug must be at least 3 characters')
    .matches(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens')
    .required('Slug is required'),
  description: yup.string().min(10, 'Description must be at least 10 characters').required('Description is required'),
  durationWeeks: yup.number()
    .integer('Duration must be a whole number')
    .positive('Duration must be positive')
    .required('Duration is required'),
  price: yup.number().nullable().default(null),
  isActive: yup.boolean().default(true),
  tags: yup.array(yup.string().min(1, 'Tag cannot be empty')).min(1, 'At least one tag is required').max(8, 'Maximum 8 tags allowed').required('Tags are required'),
  modules: yup.array(yup.object({
    id: yup.string().default(''),
    title: yup.string().min(1, 'Module title is required').required('Module title is required'),
    lessons: yup.array(yup.string().min(1, 'Lesson cannot be empty')).min(1, 'At least one lesson is required').required('Lessons are required'),
  })).min(1, 'At least one module is required').required('Modules are required'),
});

export const subscribeSchema = yup.object({
  planId: yup.string().required('Plan ID is required'),
});

export const progressSchema = yup.object({
  moduleId: yup.string().required('Module ID is required'),
  completed: yup.boolean().required('Completion status is required'),
  subscriptionId: yup.string().optional(),
  clientSubscription: yup.object().optional(), // Allow client to send their localStorage subscription
});

export type Plan = yup.InferType<typeof planSchema>;
export type SubscribeRequest = yup.InferType<typeof subscribeSchema>;
export type ProgressRequest = yup.InferType<typeof progressSchema>;

export interface Subscription {
  id: string;
  planId: string;
  userId: string;
  subscribedAt: string;
  progress: Record<string, boolean>; // moduleId -> completed
}
