import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const projectCreateSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
});

export const taskCreateSchema = z.object({
  title: z.string().min(2),
  description: z.string().optional(),
  assigneeId: z.string(),
  dueDate: z.string().datetime().optional(),
  priority: z.enum(["low", "medium", "high", "critical"]).default("medium"),
});

export const taskUpdateSchema = z.object({
  title: z.string().min(2).optional(),
  description: z.string().optional(),
  assigneeId: z.string().optional(),
  dueDate: z.string().datetime().optional(),
  status: z.enum(["todo", "in_progress", "done"]).optional(),
  priority: z.enum(["low", "medium", "high", "critical"]).optional(),
});

export const threadCreateSchema = z.object({
  name: z.string().min(2),
});

export const messageCreateSchema = z.object({
  body: z.string().min(1),
});

export const availabilitySchema = z.object({
  availability: z.enum(["available","likely_available","not_available","sick"]),
});

export const roleSchema = z.object({
  role: z.enum(["project_lead","member","viewer"]),
});

export const markReadSchema = z.object({
  isRead: z.boolean(),
});
