CREATE TABLE IF NOT EXISTS "WaBotConfig" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "apiBaseUrl" text NOT NULL,
  "encryptedApiKey" text NOT NULL,
  "apiKeyPreview" text NOT NULL,
  "isEnabled" boolean DEFAULT false NOT NULL,
  "status" text DEFAULT 'DISCONNECTED' NOT NULL,
  "lastTestedAt" timestamp (3),
  "lastError" text,
  "updatedBy" text,
  "createdAt" timestamp (3) DEFAULT now() NOT NULL,
  "updatedAt" timestamp (3) NOT NULL
);
