package profile

import (
	"go.laravel.com/auth"
	"go.laravel.com/db"
	"go.laravel.com/hash"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type UpdateProfile struct {
	Name string `json:"name"`
}

func (f *UpdateProfile) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(255)),
	)
}

type ChangePassword struct {
	CurrentPassword string `json:"current_password"`
	Password        string `json:"password"`
}

func (f *ChangePassword) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.CurrentPassword, rule.Required, auth.CurrentPassword),
		rule.Field(&f.Password, rule.Required, rule.Min(8), hash.Password, rule.Confirmed),
	)
}

func Edit(r *web.Request) *web.Response {
	return inertia.Render("Profile/Edit")
}

func Update(r *web.Request) *web.Response {
	form, err := r.Validate[UpdateProfile]()
	if err != nil {
		return web.Fail(err)
	}

	user := models.CurrentUser(r)
	if user == nil {
		return web.Abort(403)
	}

	if err := model.Update(r, user, db.Values{"name": form.Name}); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Nama berhasil diperbarui.")

	return web.Back()
}

func UpdatePassword(r *web.Request) *web.Response {
	form, err := r.Validate[ChangePassword]()
	if err != nil {
		return web.Fail(err)
	}

	user := models.CurrentUser(r)
	if user == nil {
		return web.Abort(403)
	}
	if hash.Check(form.Password, user.Password) {
		return web.Invalid("password", "Password baru tidak boleh sama dengan password lama.")
	}

	if err := auth.UpdatePassword(r, form.Password); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Password berhasil diperbarui.")

	return web.Back()
}
