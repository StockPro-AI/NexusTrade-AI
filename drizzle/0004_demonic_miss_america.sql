CREATE TABLE `optimizationMetrics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`optimizationRunId` int NOT NULL,
	`iteration` int NOT NULL,
	`parameters` json,
	`sharpeRatio` decimal(10,4),
	`maxDrawdown` decimal(10,4),
	`totalReturn` decimal(10,4),
	`winRate` decimal(5,2),
	`profitFactor` decimal(10,4),
	`overfittingIndicator` decimal(5,2),
	`monteCarloValidation` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `optimizationMetrics_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `optimizationRuns` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`strategyId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`status` enum('pending','running','completed','failed') NOT NULL DEFAULT 'pending',
	`optimizationMethod` varchar(100) NOT NULL,
	`parameters` json,
	`optimizedParameters` json,
	`backtestResults` json,
	`optimizedMetrics` json,
	`overfittingScore` decimal(5,2),
	`monteCarloScore` decimal(5,2),
	`totalIterations` int,
	`bestIteration` int,
	`improvementPercent` decimal(10,2),
	`startedAt` timestamp,
	`completedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `optimizationRuns_id` PRIMARY KEY(`id`)
);
