import { relations } from "drizzle-orm";
import {
  users,
  appRoles,
  userRoleAccess,
  services,
  visitors,
  queues,
  notifications,
} from "./schema";

// User relations
export const usersRelations = relations(users, ({ many }) => ({
  queues: many(queues),
  notifications: many(notifications),
}));

export const appRolesRelations = relations(appRoles, ({ many }) => ({
  userAccess: many(userRoleAccess),
}));

export const userRoleAccessRelations = relations(userRoleAccess, ({ one }) => ({
  role: one(appRoles, {
    fields: [userRoleAccess.roleId],
    references: [appRoles.id],
  }),
}));

// Service relations
export const servicesRelations = relations(services, ({ many }) => ({
  queues: many(queues),
}));

// Visitor relations
export const visitorsRelations = relations(visitors, ({ many }) => ({
  queues: many(queues),
}));

// Queue relations
export const queuesRelations = relations(queues, ({ one }) => ({
  visitor: one(visitors, {
    fields: [queues.visitorId],
    references: [visitors.id],
  }),
  service: one(services, {
    fields: [queues.serviceId],
    references: [services.id],
  }),
  admin: one(users, {
    fields: [queues.adminId],
    references: [users.id],
  }),
}));

// Notification relations
export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
}));
