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
  primaryKey,
} from "drizzle-orm/pg-core";

// Enums
export const roleEnum = pgEnum("Role", ["SUPERADMIN", "ADMIN", "VIEWER"]);
export const serviceStatusEnum = pgEnum("ServiceStatus", ["ACTIVE", "INACTIVE"]);
export const queueStatusEnum = pgEnum("QueueStatus", [
  "WAITING",
  "SERVING",
  "COMPLETED",
  "CANCELED",
]);
export const queueTypeEnum = pgEnum("QueueType", ["ONLINE", "OFFLINE"]);

// User table (system/app DB users)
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

// App role catalog
export const appRoles = pgTable(
  "AppRole",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    code: roleEnum("code").notNull(),
    name: text("name").notNull(),
    description: text("description"),
    createdAt: timestamp("createdAt", { precision: 3, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updatedAt", { precision: 3, mode: "date" })
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => ({
    codeUnique: uniqueIndex("AppRole_code_key").on(table.code),
  })
);

// Mapping legacy/auth username to app roles in system DB
export const userRoleAccess = pgTable(
  "UserRoleAccess",
  {
    username: text("username").notNull(),
    roleId: uuid("roleId")
      .notNull()
      .references(() => appRoles.id, { onDelete: 'cascade' }),
    createdAt: timestamp("createdAt", { precision: 3, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updatedAt", { precision: 3, mode: "date" })
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.username, table.roleId], name: "UserRoleAccess_pkey" }),
    usernameIdx: index("UserRoleAccess_username_idx").on(table.username),
    roleIdx: index("UserRoleAccess_roleId_idx").on(table.roleId),
  })
);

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

// External WhatsApp Bot API configuration (bot implementation lives outside this repo)
export const waBotConfigs = pgTable("WaBotConfig", {
  id: uuid("id").primaryKey().defaultRandom(),
  apiBaseUrl: text("apiBaseUrl").notNull(),
  encryptedApiKey: text("encryptedApiKey").notNull(),
  apiKeyPreview: text("apiKeyPreview").notNull(),
  isEnabled: boolean("isEnabled").notNull().default(false),
  status: text("status").notNull().default("DISCONNECTED"),
  lastTestedAt: timestamp("lastTestedAt", { precision: 3, mode: "date" }),
  lastError: text("lastError"),
  updatedBy: text("updatedBy"),
  createdAt: timestamp("createdAt", { precision: 3, mode: "date" })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updatedAt", { precision: 3, mode: "date" })
    .notNull()
    .$onUpdate(() => new Date()),
});

// Display videos for tampilan-antrean page (YouTube/Google Drive playlist)
export const displayVideos = pgTable(
  "DisplayVideo",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: text("title").notNull(),
    videoUrl: text("videoUrl").notNull(),
    videoType: text("videoType").notNull(), // 'youtube' or 'google_drive'
    isActive: boolean("isActive").notNull().default(true),
    displayOrder: integer("displayOrder").notNull(),
    createdAt: timestamp("createdAt", { precision: 3, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updatedAt", { precision: 3, mode: "date" })
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => ({
    displayOrderIdx: index("DisplayVideo_displayOrder_idx").on(table.displayOrder),
  })
);

// Service ratings from visitors (post-service feedback)
export const serviceRatings = pgTable(
  "ServiceRating",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    queueId: uuid("queueId")
      .notNull()
      .references(() => queues.id, { onDelete: 'cascade' }),
    adminId: uuid("adminId")
      .notNull()
      .references(() => users.id),
    rating: integer("rating").notNull(), // 1-5 stars
    feedback: text("feedback"),
    createdAt: timestamp("createdAt", { precision: 3, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    queueIdIdx: index("ServiceRating_queueId_idx").on(table.queueId),
    adminIdIdx: index("ServiceRating_adminId_idx").on(table.adminId),
    createdAtIdx: index("ServiceRating_createdAt_idx").on(table.createdAt),
  })
);
