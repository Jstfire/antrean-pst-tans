import {
  pgTable,
  pgEnum,
  uuid,
  text,
  timestamp,
  integer,
  boolean,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

// Enums
export const roleEnum = pgEnum("Role", ["SUPERADMIN", "ADMIN"]);
export const serviceStatusEnum = pgEnum("ServiceStatus", ["ACTIVE", "INACTIVE"]);
export const queueStatusEnum = pgEnum("QueueStatus", [
  "WAITING",
  "SERVING",
  "COMPLETED",
  "CANCELED",
]);
export const queueTypeEnum = pgEnum("QueueType", ["ONLINE", "OFFLINE"]);

// User table
export const users = pgTable("User", {
  id: uuid("id").primaryKey().defaultRandom(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  role: roleEnum("role").notNull().default("ADMIN"),
  createdAt: timestamp("createdAt", { precision: 3, mode: "date" })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updatedAt", { precision: 3, mode: "date" })
    .notNull()
    .$onUpdate(() => new Date()),
});

// Service table
export const services = pgTable("Service", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  status: serviceStatusEnum("status").notNull().default("ACTIVE"),
  createdAt: timestamp("createdAt", { precision: 3, mode: "date" })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updatedAt", { precision: 3, mode: "date" })
    .notNull()
    .$onUpdate(() => new Date()),
});

// Visitor table
export const visitors = pgTable("Visitor", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  institution: text("institution"),
  email: text("email"),
  createdAt: timestamp("createdAt", { precision: 3, mode: "date" })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updatedAt", { precision: 3, mode: "date" })
    .notNull()
    .$onUpdate(() => new Date()),
});

// Queue table
export const queues = pgTable(
  "Queue",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    queueNumber: integer("queueNumber").notNull(),
    status: queueStatusEnum("status").notNull().default("WAITING"),
    queueType: queueTypeEnum("queueType").notNull().default("OFFLINE"),
    visitorId: uuid("visitorId")
      .notNull()
      .references(() => visitors.id),
    serviceId: uuid("serviceId")
      .notNull()
      .references(() => services.id),
    adminId: uuid("adminId").references(() => users.id),
    startTime: timestamp("startTime", { precision: 3, mode: "date" }),
    endTime: timestamp("endTime", { precision: 3, mode: "date" }),
    createdAt: timestamp("createdAt", { precision: 3, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updatedAt", { precision: 3, mode: "date" })
      .notNull()
      .$onUpdate(() => new Date()),
    tempUuid: text("tempUuid").unique(),
    filledSKD: boolean("filledSKD").notNull().default(false),
    trackingLink: text("trackingLink").unique(),
  },
  (table) => ({
    visitorIdIdx: index("Queue_visitorId_idx").on(table.visitorId),
    serviceIdIdx: index("Queue_serviceId_idx").on(table.serviceId),
    adminIdIdx: index("Queue_adminId_idx").on(table.adminId),
  })
);

// QRCode table
export const qrCodes = pgTable("QRCode", {
  id: uuid("id").primaryKey().defaultRandom(),
  staticUuid: text("staticUuid").notNull().unique(),
  path: text("path").notNull(),
  createdAt: timestamp("createdAt", { precision: 3, mode: "date" })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updatedAt", { precision: 3, mode: "date" })
    .notNull()
    .$onUpdate(() => new Date()),
});

// TempVisitorLink table
export const tempVisitorLinks = pgTable("TempVisitorLink", {
  id: uuid("id").primaryKey().defaultRandom(),
  uuid: text("uuid").notNull().unique(),
  expiresAt: timestamp("expiresAt", { precision: 3, mode: "date" }).notNull(),
  createdAt: timestamp("createdAt", { precision: 3, mode: "date" })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updatedAt", { precision: 3, mode: "date" })
    .notNull()
    .$onUpdate(() => new Date()),
  used: boolean("used").notNull().default(false),
});

// Notification table
export const notifications = pgTable(
  "Notification",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    type: text("type").notNull(),
    title: text("title").notNull(),
    message: text("message").notNull(),
    isRead: boolean("isRead").notNull().default(false),
    createdAt: timestamp("createdAt", { precision: 3, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updatedAt", { precision: 3, mode: "date" })
      .notNull()
      .$onUpdate(() => new Date()),
    userId: uuid("userId").references(() => users.id),
  },
  (table) => ({
    userIdIdx: index("Notification_userId_idx").on(table.userId),
  })
);
