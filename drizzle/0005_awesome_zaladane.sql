CREATE TABLE `analytics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userAccountId` int NOT NULL,
	`eventType` varchar(100) NOT NULL,
	`action` varchar(100) NOT NULL,
	`serviceType` varchar(100) NOT NULL DEFAULT 'none',
	`insuranceCarrier` varchar(100),
	`selectedOption` varchar(100),
	`metadata` text,
	`timestamp` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `analytics_id` PRIMARY KEY(`id`)
);
