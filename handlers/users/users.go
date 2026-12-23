package users

import (
	"go.laravel.com/db"
	"go.laravel.com/hash"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type NewUser struct {
	Name     string `json:"name"`
	Email    string `json:"email" transform:"lowercase"`
	Role     string `json:"role"`
	Password string `json:"password"`
}

func (f *NewUser) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(255)),
		rule.Field(&f.Email, rule.Required, rule.Email, model.Unique[models.User]()),
		rule.Field(&f.Role, rule.Required, rule.In("admin", "staff")),
		rule.Field(&f.Password, rule.Required, rule.Min(8), hash.Password),
	)
}

type EditUser struct {
	Name  string `json:"name"`
	Email string `json:"email" transform:"lowercase"`
	Role  string `json:"role"`
}

func (f *EditUser) Rules(r *web.Request) (validation.Rules, error) {
	user, err := model.Find[models.User](r, r.PathValue("user"))
	if err != nil {
		return validation.Rules{}, err
	}

	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(255)),
		rule.Field(&f.Email, rule.Required, rule.Email, model.Unique[models.User]().Ignore(user)),
		rule.Field(&f.Role, rule.Required, rule.In("admin", "staff")),
	), nil
}

type UpdateUserStatus struct {
	Status string `json:"status"`
}

func (f *UpdateUserStatus) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Status, rule.Required, rule.In("aktif", "nonaktif")),
	)
}

type ResetUserPassword struct {
	Password string `json:"password"`
}

func (f *ResetUserPassword) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Password, rule.Required, rule.Min(8), hash.Password, rule.Confirmed),
	)
}

func List(r *web.Request) *web.Response {
	search := r.URL.Query().Get("search")
	role := r.URL.Query().Get("role")
	status := r.URL.Query().Get("status")

	users, err := model.Query[models.User]().
		When(search != "", func(q *model.Builder[models.User]) *model.Builder[models.User] {
			return q.WhereGroup(func(q *model.Builder[models.User]) *model.Builder[models.User] {
				pattern := "%" + search + "%"
				return q.Where("name", "like", pattern).OrWhere("email", "like", pattern)
			})
		}).
		When(role != "", func(q *model.Builder[models.User]) *model.Builder[models.User] {
			return q.WhereEq("role", role)
		}).
		When(status != "", func(q *model.Builder[models.User]) *model.Builder[models.User] {
			return q.WhereEq("status", status)
		}).
		Latest("id").
		Paginate(r, r.Page(10))
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Users/Index", inertia.Props{
		"users":  users.WithQueryString(),
		"search": search,
		"role":   role,
		"status": status,
	})
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[NewUser]()
	if err != nil {
		return web.Fail(err)
	}

	password, err := hash.Make(r, form.Password)
	if err != nil {
		return web.Fail(err)
	}

	user := models.User{
		Name:     form.Name,
		Email:    form.Email,
		Role:     form.Role,
		Status:   "aktif",
		Password: password,
	}
	if err := model.Create(r, &user); err != nil {
		return web.Fail(err)
	}

	return web.Back()
}

func Update(r *web.Request) *web.Response {
	form, err := r.Validate[EditUser]()
	if err != nil {
		return web.Fail(err)
	}

	user, err := model.Find[models.User](r, r.PathValue("user"))
	if err != nil {
		return web.Fail(err)
	}

	if user.Role == "admin" && form.Role != "admin" && user.Status == "aktif" {
		hasAnotherAdmin, err := hasAnotherActiveAdmin(r, user.ID)
		if err != nil {
			return web.Fail(err)
		}
		if !hasAnotherAdmin {
			return web.Invalid("role", "Perubahan ditolak karena harus ada minimal satu admin aktif.")
		}
	}

	if err := model.Update(r, &user, db.Values{
		"name":  form.Name,
		"email": form.Email,
		"role":  form.Role,
	}); err != nil {
		return web.Fail(err)
	}

	return web.Back()
}

func UpdateStatus(r *web.Request) *web.Response {
	form, err := r.Validate[UpdateUserStatus]()
	if err != nil {
		return web.Fail(err)
	}

	user, err := model.Find[models.User](r, r.PathValue("user"))
	if err != nil {
		return web.Fail(err)
	}

	if user.Role == "admin" && user.Status == "aktif" && form.Status == "nonaktif" {
		hasAnotherAdmin, err := hasAnotherActiveAdmin(r, user.ID)
		if err != nil {
			return web.Fail(err)
		}
		if !hasAnotherAdmin {
			return web.Invalid("status", "Perubahan ditolak karena harus ada minimal satu admin aktif.")
		}
	}

	if err := model.Update(r, &user, db.Values{"status": form.Status}); err != nil {
		return web.Fail(err)
	}

	return web.Back()
}

func ResetPassword(r *web.Request) *web.Response {
	form, err := r.Validate[ResetUserPassword]()
	if err != nil {
		return web.Fail(err)
	}

	user, err := model.Find[models.User](r, r.PathValue("user"))
	if err != nil {
		return web.Fail(err)
	}

	password, err := hash.Make(r, form.Password)
	if err != nil {
		return web.Fail(err)
	}

	if err := model.Update(r, &user, db.Values{"password": password}); err != nil {
		return web.Fail(err)
	}

	return web.Back()
}

func hasAnotherActiveAdmin(r *web.Request, userID int64) (bool, error) {
	count, err := db.Table("users").
		WhereEq("role", "admin").
		WhereEq("status", "aktif").
		WhereNe("id", userID).
		Count(r)
	if err != nil {
		return false, err
	}

	return count > 0, nil
}
