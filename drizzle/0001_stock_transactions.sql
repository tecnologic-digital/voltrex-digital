CREATE TABLE `sale_commits` (
	`order_id` text PRIMARY KEY NOT NULL,
	`valid` integer NOT NULL,
	CONSTRAINT "sale_is_valid" CHECK("sale_commits"."valid" = 1)
);
