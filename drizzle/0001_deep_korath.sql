CREATE TABLE `agents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`agentType` enum('strategy_dev','backtesting','execution','self_improvement','monitoring') NOT NULL,
	`status` enum('running','idle','error','paused') NOT NULL DEFAULT 'idle',
	`configuration` json,
	`skillVersion` varchar(64),
	`lastActivity` timestamp DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `agents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `apiKeys` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`providerId` int,
	`keyName` varchar(255) NOT NULL,
	`keyType` enum('hyperliquid','alpha_vantage','finnhub','alpaca','other') NOT NULL,
	`encryptedKey` text NOT NULL,
	`encryptedSecret` text,
	`isActive` boolean NOT NULL DEFAULT true,
	`lastUsed` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `apiKeys_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `backtestResults` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`strategyId` int NOT NULL,
	`backtestDate` timestamp NOT NULL DEFAULT (now()),
	`totalReturn` decimal(10,4),
	`sharpeRatio` decimal(10,4),
	`maxDrawdown` decimal(10,4),
	`winRate` decimal(10,4),
	`profitFactor` decimal(10,4),
	`numTrades` int,
	`resultsJson` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `backtestResults_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `mcpProviders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`providerType` enum('hyperliquid','alpaca','binance','kraken','other') NOT NULL,
	`isActive` boolean NOT NULL DEFAULT false,
	`configuration` json,
	`dockerUrl` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `mcpProviders_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`content` text NOT NULL,
	`notificationType` enum('liquidation_risk','agent_error','strategy_deployed','unusual_pnl','info') NOT NULL,
	`isRead` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `performanceMetrics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`strategyId` int,
	`timestamp` timestamp NOT NULL DEFAULT (now()),
	`pnl` decimal(20,8),
	`sharpeRatio` decimal(10,4),
	`maxDrawdown` decimal(10,4),
	`activeStrategies` int,
	`runningAgents` int,
	CONSTRAINT `performanceMetrics_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `prompts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`agentId` int,
	`promptName` varchar(255) NOT NULL,
	`promptContent` text NOT NULL,
	`promptType` enum('strategy_analysis','backtest_review','log_summary','custom') NOT NULL,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `prompts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `skills` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`agentId` int,
	`skillName` varchar(255) NOT NULL,
	`skillContent` text NOT NULL,
	`skillVersion` varchar(64),
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `skills_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `strategies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`status` enum('active','inactive','testing','archived') NOT NULL DEFAULT 'testing',
	`parameters` json,
	`performanceMetrics` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `strategies_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `trades` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`strategyId` int,
	`agentId` int,
	`symbol` varchar(50) NOT NULL,
	`side` enum('long','short') NOT NULL,
	`entryPrice` decimal(20,8),
	`exitPrice` decimal(20,8),
	`quantity` decimal(20,8),
	`profitLoss` decimal(20,8),
	`profitLossPercent` decimal(10,4),
	`entryTime` timestamp,
	`exitTime` timestamp,
	`status` enum('open','closed','cancelled') NOT NULL DEFAULT 'open',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `trades_id` PRIMARY KEY(`id`)
);
