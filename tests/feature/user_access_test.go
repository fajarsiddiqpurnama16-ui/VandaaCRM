package feature_test

import (
	"fmt"
	"net/url"
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/hash"
	"go.laravel.com/model"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestStaffCannotManageUsersOrDeleteCustomers(t *testing.T) {
	client := tests.New(t)
	staff := client.Create(factories.User)
	customer := models.Customer{
		Name:   "Protected Customer",
		Phone:  "081234567890",
		Status: "aktif",
	}
	if err := model.Create(client.Context(), &customer); err != nil {
		t.Fatal(err)
	}

	client.ActingAs(&staff).Get("/users").AssertForbidden()
	client.ActingAs(&staff).
		Delete(fmt.Sprintf("/customers/%d", customer.ID)).
		AssertForbidden()
	client.AssertModelExists(&customer)
}

func TestAdminCannotRemoveTheLastActiveAdminRole(t *testing.T) {
	client := tests.New(t)
	admin := client.Create(factories.User)
	if err := model.Update(client.Context(), &admin, db.Values{"role": "admin"}); err != nil {
		t.Fatal(err)
	}
	admin.Role = "admin"

	client.ActingAs(&admin).
		From("/users").
		Put(fmt.Sprintf("/users/%d", admin.ID), url.Values{
			"name":  {admin.Name},
			"email": {admin.Email},
			"role":  {"staff"},
		}).
		AssertRedirectBackWithErrors("role")

	client.ActingAs(&admin).
		Get("/users").
		AssertOK().
		AssertInertia("Users/Index").
		AssertPropMissing("auth.user.password")
}

func TestAdminCanCreateAStaffUserAndDuplicateEmailIsRejected(t *testing.T) {
	client := tests.New(t)
	admin := client.Create(factories.User)
	if err := model.Update(client.Context(), &admin, db.Values{"role": "admin"}); err != nil {
		t.Fatal(err)
	}
	admin.Role = "admin"

	client.ActingAs(&admin).
		From("/users").
		Post("/users", url.Values{
			"name":     {"Staf Baru"},
			"email":    {"staff-new@example.com"},
			"role":     {"staff"},
			"password": {"initial-password"},
		}).
		AssertRedirectBackWithoutErrors()

	client.AssertDatabaseHas("users", db.Values{
		"email":  "staff-new@example.com",
		"role":   "staff",
		"status": "aktif",
	})
	user, err := model.Query[models.User]().
		WhereEq("email", "staff-new@example.com").
		First(client.Context())
	if err != nil {
		t.Fatal(err)
	}
	if !hash.Check("initial-password", user.Password) {
		t.Fatal("expected the new user's password to be hashed")
	}

	client.ActingAs(&admin).
		From("/users").
		Post("/users", url.Values{
			"name":     {"Email Duplikat"},
			"email":    {"staff-new@example.com"},
			"role":     {"staff"},
			"password": {"another-password"},
		}).
		AssertRedirectBackWithErrors("email")
}

func TestAdminCanDeactivateAStaffUser(t *testing.T) {
	client := tests.New(t)
	admin := client.Create(factories.User)
	if err := model.Update(client.Context(), &admin, db.Values{"role": "admin"}); err != nil {
		t.Fatal(err)
	}
	admin.Role = "admin"
	staff := client.Create(factories.User)

	client.ActingAs(&admin).
		From("/users").
		Put(fmt.Sprintf("/users/%d/status", staff.ID), url.Values{"status": {"nonaktif"}}).
		AssertRedirectBackWithoutErrors()

	client.Refresh(&staff)
	client.ActingAs(&staff).Get("/dashboard").AssertForbidden()
}

func TestInactiveUsersCannotLogInOrContinueUsingTheirSession(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	if err := model.Update(client.Context(), &user, db.Values{"status": "nonaktif"}); err != nil {
		t.Fatal(err)
	}
	user.Status = "nonaktif"

	client.From("/login").
		Post("/login", url.Values{
			"email":    {user.Email},
			"password": {"password"},
		}).
		AssertRedirectBackWithErrors("email")

	client.ActingAs(&user).Get("/dashboard").AssertForbidden()
}

func TestUsersCanChangePasswordButNotReuseTheCurrentPassword(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	path := "/profile/password"

	client.ActingAs(&user).
		From("/profile").
		Put(path, url.Values{
			"current_password":      {"password"},
			"password":              {"password"},
			"password_confirmation": {"password"},
		}).
		AssertRedirectBackWithErrors("password")

	client.ActingAs(&user).
		From("/profile").
		Put(path, url.Values{
			"current_password":      {"password"},
			"password":              {"a-new-password"},
			"password_confirmation": {"a-new-password"},
		}).
		AssertRedirectBackWithoutErrors()

	updated, err := model.Find[models.User](client.Context(), user.ID)
	if err != nil {
		t.Fatal(err)
	}
	if updated.Password == "a-new-password" || !hash.Check("a-new-password", updated.Password) {
		t.Fatal("expected a stored password hash matching the new password")
	}
}
