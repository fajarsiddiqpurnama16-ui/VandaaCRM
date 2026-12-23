package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createInteractionsTable(ctx context.Context) error {
	return schema.Create(ctx, "interactions", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("customer_id").Constrained().CascadeOnDelete()
		table.String("type")
		table.Text("note")
		table.Timestamps()
	})
}
