CREATE TABLE `categories` (
	`id` text PRIMARY KEY NOT NULL,
	`name_ko` text NOT NULL,
	`name_en` text NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `project_categories` (
	`project_id` text NOT NULL,
	`category_id` text NOT NULL,
	PRIMARY KEY(`project_id`, `category_id`),
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `project_images` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`storage_key` text NOT NULL,
	`alt_ko` text DEFAULT '' NOT NULL,
	`alt_en` text DEFAULT '' NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `projects` (
	`id` text PRIMARY KEY NOT NULL,
	`title_ko` text DEFAULT '' NOT NULL,
	`title_en` text DEFAULT '' NOT NULL,
	`summary_ko` text DEFAULT '' NOT NULL,
	`summary_en` text DEFAULT '' NOT NULL,
	`body_ko` text DEFAULT '' NOT NULL,
	`body_en` text DEFAULT '' NOT NULL,
	`year` text DEFAULT '' NOT NULL,
	`role_ko` text DEFAULT '' NOT NULL,
	`role_en` text DEFAULT '' NOT NULL,
	`medium_ko` text DEFAULT '' NOT NULL,
	`medium_en` text DEFAULT '' NOT NULL,
	`location_ko` text DEFAULT '' NOT NULL,
	`location_en` text DEFAULT '' NOT NULL,
	`video_url` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `site_settings` (
	`id` text PRIMARY KEY NOT NULL,
	`about_ko` text DEFAULT '' NOT NULL,
	`about_en` text DEFAULT '' NOT NULL,
	`contact_email` text DEFAULT '' NOT NULL
);
