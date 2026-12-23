package migrations

import (
	"context"

	"go.laravel.com/db"
	"go.laravel.com/schema"
)

func addRoleAndStatusToUsersTable(ctx context.Context) error {
	if err := schema.Alter(ctx, "users", func(table *schema.Blueprint) {
		table.String("role").Default("staff")
		table.String("status").Default("aktif")
	}); err != nil {
		return err
	}

	_, err := db.Table("users").
		WhereEq("email", "admin2@example.com").
		Update(ctx, db.Values{"role": "admin"})

	return err
}
