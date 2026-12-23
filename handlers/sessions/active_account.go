package sessions

import (
	"net/http"

	"go.laravel.com/auth"
	"go.laravel.com/web"

	"app/models"
)

type ActiveAccount struct{}

func (ActiveAccount) Handle(r *web.Request, next web.Next) *web.Response {
	user := models.CurrentUser(r)
	if user == nil || user.Status == "aktif" {
		return next(r)
	}

	if err := auth.Logout(r); err != nil {
		return web.Fail(err)
	}

	return web.Abort(http.StatusForbidden)
}
