CREATE TABLE IF NOT EXISTS `leads` (
	`id` text PRIMARY KEY NOT NULL,
	`idNumber` text,
	`phoneNumber` text NOT NULL,
	`dateToCall` text NOT NULL,
	`status` text NOT NULL,
	`name` text,
	`location` text,
	`package` text,
	`estateName` text,
	`apartmentName` text,
	`submissionId` text,
	`createdAt` text NOT NULL,
	`updatedAt` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `leads_idNumber_unique` ON `leads` (`idNumber`);--> statement-breakpoint
CREATE UNIQUE INDEX `leads_submissionId_unique` ON `leads` (`submissionId`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `received_submissions` (
	`submissionId` text PRIMARY KEY NOT NULL,
	`receivedAt` text NOT NULL
);
