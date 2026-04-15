CREATE TABLE `deductibleTracker` (
	`id` int AUTO_INCREMENT NOT NULL,
	`insuranceProfileId` int NOT NULL,
	`yearToDateSpent` int NOT NULL DEFAULT 0,
	`remainingDeductible` int NOT NULL,
	`yearToDateOutOfPocket` int NOT NULL DEFAULT 0,
	`lastUpdated` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `deductibleTracker_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `insuranceCarriers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`code` varchar(50) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `insuranceCarriers_id` PRIMARY KEY(`id`),
	CONSTRAINT `insuranceCarriers_name_unique` UNIQUE(`name`),
	CONSTRAINT `insuranceCarriers_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `insuranceProfiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userAccountId` int NOT NULL,
	`carrierId` int NOT NULL,
	`memberID` varchar(100) NOT NULL,
	`planName` varchar(255),
	`planType` enum('PPO','HMO','HDHP','POS','EPO','Other') NOT NULL,
	`deductible` int NOT NULL,
	`outOfPocketMax` int NOT NULL,
	`copay` int,
	`coinsurance` int,
	`planYear` int NOT NULL,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `insuranceProfiles_id` PRIMARY KEY(`id`)
);
