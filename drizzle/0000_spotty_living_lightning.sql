CREATE TYPE "public"."QueueStatus" AS ENUM('WAITING', 'SERVING', 'COMPLETED', 'CANCELED');--> statement-breakpoint
CREATE TYPE "public"."QueueType" AS ENUM('ONLINE', 'OFFLINE');--> statement-breakpoint
CREATE TYPE "public"."Role" AS ENUM('SUPERADMIN', 'ADMIN');--> statement-breakpoint
CREATE TYPE "public"."ServiceStatus" AS ENUM('ACTIVE', 'INACTIVE');--> statement-breakpoint
CREATE TABLE "Notification" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"type" text NOT NULL,
	"title" text NOT NULL,
	"message" text NOT NULL,
	"isRead" boolean DEFAULT false NOT NULL,
	"createdAt" timestamp (3) DEFAULT now() NOT NULL,
	"updatedAt" timestamp (3) NOT NULL,
	"userId" uuid
);
--> statement-breakpoint
CREATE TABLE "QRCode" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"staticUuid" text NOT NULL,
	"path" text NOT NULL,
	"createdAt" timestamp (3) DEFAULT now() NOT NULL,
	"updatedAt" timestamp (3) NOT NULL,
	CONSTRAINT "QRCode_staticUuid_unique" UNIQUE("staticUuid")
);
--> statement-breakpoint
CREATE TABLE "Queue" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"queueNumber" integer NOT NULL,
	"status" "QueueStatus" DEFAULT 'WAITING' NOT NULL,
	"queueType" "QueueType" DEFAULT 'OFFLINE' NOT NULL,
	"visitorId" uuid NOT NULL,
	"serviceId" uuid NOT NULL,
	"adminId" uuid,
	"startTime" timestamp (3),
	"endTime" timestamp (3),
	"createdAt" timestamp (3) DEFAULT now() NOT NULL,
	"updatedAt" timestamp (3) NOT NULL,
	"tempUuid" text,
	"filledSKD" boolean DEFAULT false NOT NULL,
	"trackingLink" text,
	CONSTRAINT "Queue_tempUuid_unique" UNIQUE("tempUuid"),
	CONSTRAINT "Queue_trackingLink_unique" UNIQUE("trackingLink")
);
--> statement-breakpoint
CREATE TABLE "Service" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"status" "ServiceStatus" DEFAULT 'ACTIVE' NOT NULL,
	"createdAt" timestamp (3) DEFAULT now() NOT NULL,
	"updatedAt" timestamp (3) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "TempVisitorLink" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"uuid" text NOT NULL,
	"expiresAt" timestamp (3) NOT NULL,
	"createdAt" timestamp (3) DEFAULT now() NOT NULL,
	"updatedAt" timestamp (3) NOT NULL,
	"used" boolean DEFAULT false NOT NULL,
	CONSTRAINT "TempVisitorLink_uuid_unique" UNIQUE("uuid")
);
--> statement-breakpoint
CREATE TABLE "User" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"username" text NOT NULL,
	"password" text NOT NULL,
	"name" text NOT NULL,
	"role" "Role" DEFAULT 'ADMIN' NOT NULL,
	"createdAt" timestamp (3) DEFAULT now() NOT NULL,
	"updatedAt" timestamp (3) NOT NULL,
	CONSTRAINT "User_username_unique" UNIQUE("username")
);
--> statement-breakpoint
CREATE TABLE "Visitor" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"phone" text NOT NULL,
	"institution" text,
	"email" text,
	"createdAt" timestamp (3) DEFAULT now() NOT NULL,
	"updatedAt" timestamp (3) NOT NULL
);
--> statement-breakpoint
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_User_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Queue" ADD CONSTRAINT "Queue_visitorId_Visitor_id_fk" FOREIGN KEY ("visitorId") REFERENCES "public"."Visitor"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Queue" ADD CONSTRAINT "Queue_serviceId_Service_id_fk" FOREIGN KEY ("serviceId") REFERENCES "public"."Service"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Queue" ADD CONSTRAINT "Queue_adminId_User_id_fk" FOREIGN KEY ("adminId") REFERENCES "public"."User"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "Notification_userId_idx" ON "Notification" USING btree ("userId");--> statement-breakpoint
CREATE INDEX "Queue_visitorId_idx" ON "Queue" USING btree ("visitorId");--> statement-breakpoint
CREATE INDEX "Queue_serviceId_idx" ON "Queue" USING btree ("serviceId");--> statement-breakpoint
CREATE INDEX "Queue_adminId_idx" ON "Queue" USING btree ("adminId");