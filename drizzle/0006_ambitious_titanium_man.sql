CREATE TABLE `careCreditApplications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userAccountId` int NOT NULL,
	`applicationId` varchar(100),
	`status` varchar(50) NOT NULL DEFAULT 'pending',
	`prequalificationScore` varchar(50),
	`approvalAmount` varchar(20),
	`apr` varchar(10),
	`promotionalTerm` varchar(50),
	`cardNumber` varchar(50),
	`expiryDate` timestamp,
	`applicationDate` timestamp DEFAULT (now()),
	`approvalDate` timestamp,
	`denialReason` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `careCreditApplications_id` PRIMARY KEY(`id`),
	CONSTRAINT `careCreditApplications_applicationId_unique` UNIQUE(`applicationId`)
);
--> statement-breakpoint
CREATE TABLE `engagementRewards` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userAccountId` int NOT NULL,
	`procedureType` varchar(100) NOT NULL,
	`providerId` int,
	`providerName` varchar(255) NOT NULL,
	`rewardAmount` varchar(20) NOT NULL,
	`status` varchar(50) NOT NULL DEFAULT 'pending',
	`claimDate` timestamp,
	`approvalDate` timestamp,
	`mailedDate` timestamp,
	`claimedDate` timestamp,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `engagementRewards_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `procedureVouchers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userAccountId` int NOT NULL,
	`voucherId` varchar(50) NOT NULL,
	`procedureType` varchar(100) NOT NULL,
	`procedureName` varchar(255) NOT NULL,
	`providerId` int,
	`providerName` varchar(255) NOT NULL,
	`purchasePrice` varchar(20) NOT NULL,
	`status` varchar(50) NOT NULL DEFAULT 'active',
	`expiryDate` timestamp NOT NULL,
	`usedDate` timestamp,
	`refundedDate` timestamp,
	`refundAmount` varchar(20),
	`moneyBackGuarantee` boolean DEFAULT true,
	`voucherCode` varchar(50),
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `procedureVouchers_id` PRIMARY KEY(`id`),
	CONSTRAINT `procedureVouchers_voucherId_unique` UNIQUE(`voucherId`)
);
--> statement-breakpoint
CREATE TABLE `providerQualityRatings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`providerId` int NOT NULL,
	`providerName` varchar(255) NOT NULL,
	`specialtyType` varchar(100) NOT NULL,
	`qualityScore` varchar(10) NOT NULL,
	`patientSatisfaction` varchar(10),
	`complicationRate` varchar(10),
	`readmissionRate` varchar(10),
	`certifications` varchar(500),
	`yearsInPractice` int,
	`reviewCount` int DEFAULT 0,
	`source` varchar(100),
	`lastUpdated` timestamp DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `providerQualityRatings_id` PRIMARY KEY(`id`)
);
