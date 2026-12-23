package seeders

import (
	"context"
	"errors"
	"os"

	laravel "go.laravel.com"
	"go.laravel.com/db"
	"go.laravel.com/hash"
	"go.laravel.com/model"

	"app/models"
)

var All = []laravel.Seeder{
	{Name: "users", Run: users},
}

func users(ctx context.Context) error {
	exists, err := model.Query[models.User]().
		WhereEq("email", "admin2@example.com").
		Exists(ctx)
	if err != nil {
		return err
	}

	values := db.Values{
		"name":   "Admin Vandaa",
		"role":   "admin",
		"status": "aktif",
	}

	if !exists {
		password, ok := os.LookupEnv("ADMIN_INITIAL_PASSWORD")
		if !ok || password == "" {
			return errors.New("ADMIN_INITIAL_PASSWORD must be set when creating the initial admin")
		}

		hashed, err := hash.Make(ctx, password)
		if err != nil {
			return err
		}
		values["password"] = hashed
	}

	_, _, err = model.FirstOrCreate[models.User](
		ctx,
		db.Values{"email": "admin2@example.com"},
		values,
	)
	if err != nil {
		return err
	}

	_, err = db.Table("users").
		WhereEq("email", "admin2@example.com").
		Update(ctx, db.Values{"role": "admin"})
	return err
}
