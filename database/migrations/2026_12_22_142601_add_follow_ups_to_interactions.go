package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func addFollowUpsToInteractions(ctx context.Context) error {
	return schema.Alter(ctx, "interactions", func(table *schema.Blueprint) {
		table.Date("follow_up_at").Nullable()
		table.Timestamp("follow_up_completed_at").Nullable()
		table.Index("follow_up_at", "follow_up_completed_at")
	})
}
