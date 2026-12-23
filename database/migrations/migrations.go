package migrations

import "go.laravel.com/db"

var All = []db.Migration{
	{Name: "0001_01_01_000000_create_users_table", Run: createUsersTable},
	{Name: "0001_01_01_000001_create_sessions_table", Run: createSessionsTable},
	{Name: "0001_01_01_000002_create_cache_table", Run: createCacheTable},
	{Name: "0001_01_01_000003_create_jobs_table", Run: createJobsTable},
	{Name: "2026_12_18_072055_create_posts_table", Run: createPostsTable},
	{Name: "2026_12_21_023113_create_customers_table", Run: createCustomersTable},
	{Name: "2026_12_21_070400_create_interactions_table", Run: createInteractionsTable},
	{Name: "2026_12_22_142600_add_customer_profile_fields_to_customers", Run: addCustomerProfileFieldsToCustomers},
	{Name: "2026_12_22_142601_add_follow_ups_to_interactions", Run: addFollowUpsToInteractions},
	{Name: "2026_12_23_014907_add_role_and_status_to_users_table", Run: addRoleAndStatusToUsersTable},
}
