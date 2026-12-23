package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func addCustomerProfileFieldsToCustomers(ctx context.Context) error {
	return schema.Alter(ctx, "customers", func(table *schema.Blueprint) {
		table.String("business_name").Nullable()
		table.Text("address").Nullable()
		table.String("source").Nullable()
		table.Text("notes").Nullable()
		table.String("social_platform").Nullable()
		table.Text("social_profile").Nullable()
	})
}
