CREATE TABLE `healthcareVendors` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`code` varchar(50) NOT NULL,
	`category` enum('imaging','lab','pharmacy','dpc','urgent_care') NOT NULL,
	`description` text,
	`website` varchar(500),
	`phone` varchar(20),
	`email` varchar(255),
	`schedulingUrl` varchar(500),
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `healthcareVendors_id` PRIMARY KEY(`id`),
	CONSTRAINT `healthcareVendors_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `vendorLocations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`vendorId` int NOT NULL,
	`city` varchar(100) NOT NULL,
	`state` varchar(2) NOT NULL,
	`zipCode` varchar(10) NOT NULL,
	`address` varchar(255),
	`phone` varchar(20),
	`hours` varchar(255),
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `vendorLocations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `vendorPricing` (
	`id` int AUTO_INCREMENT NOT NULL,
	`vendorId` int NOT NULL,
	`procedureCode` varchar(50) NOT NULL,
	`procedureName` varchar(255) NOT NULL,
	`cashPrice` int NOT NULL,
	`insurancePrice` int,
	`hospitalPrice` int,
	`region` varchar(50),
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `vendorPricing_id` PRIMARY KEY(`id`)
);
