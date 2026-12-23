package users

import (
	"net/http"

	"go.laravel.com/web"

	"app/models"
)

type AdminOnly struct{}

func (AdminOnly) Handle(r *web.Request, next web.Next) *web.Response {
	user := models.CurrentUser(r)
	if user == nil || user.Role != "admin" {
		return web.Abort(http.StatusForbidden)
	}

	return next(r)
}
