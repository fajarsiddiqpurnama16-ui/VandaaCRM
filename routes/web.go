package routes

import (
	"net/http"

	"go.laravel.com/auth"
	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/handlers/customers"
	"app/handlers/dashboard"
	"app/handlers/interactions"
	"app/handlers/posts"
	"app/handlers/profile"
	"app/handlers/sessions"
	adminusers "app/handlers/users"
	"app/handlers/welcome"
)

func Web(route *routing.Router, cfg *config.Config) {
	// Halaman utama
	route.Get("/", welcome.Show)

	// Halaman untuk tamu
	route.Middleware(auth.RedirectIfAuthenticated{}).Group(func(route *routing.Router) {
		route.Get("/login", sessions.Create).Name("login")
		route.Post("/login", sessions.Store)
	})

	// Halaman yang membutuhkan login
	route.Middleware(auth.Authenticate{}, sessions.ActiveAccount{}).Group(func(route *routing.Router) {
		route.Post("/logout", sessions.Destroy)
		route.Get("/interactions", interactions.List)
		route.Post("/interactions", interactions.Store)
		route.Put("/interactions/{interaction}", interactions.Update)

		// Dashboard
		route.Get("/dashboard", dashboard.Show).Name("dashboard")

		// Customers
		route.Get("/customers", customers.List).Name("customers.index")
		route.Post("/customers", customers.Add)
		route.Put("/customers/{customer}", customers.Edit)
		route.Delete("/customers/{customer}", customers.Remove).Middleware(adminusers.AdminOnly{})
		route.Get("/customers/{customer}", customers.Show)

		// Customer interactions
		route.Post("/customers/{customer}/interactions", interactions.Add)
		route.Delete("/interactions/{interaction}", interactions.Remove)

		// Posts
		route.Get("/posts", posts.List)
		route.Post("/posts", posts.Add)
		route.Get("/posts/{post}", posts.Detail)
		route.Put("/posts/{post}", posts.Edit)
		route.Delete("/posts/{post}", posts.Remove)

		route.Get("/profile", profile.Edit)
		route.Put("/profile", profile.Update)
		route.Put("/profile/password", profile.UpdatePassword)

		route.Middleware(adminusers.AdminOnly{}).Group(func(route *routing.Router) {
			route.Get("/users", adminusers.List).Name("users.index")
			route.Post("/users", adminusers.Store)
			route.Put("/users/{user}", adminusers.Update)
			route.Put("/users/{user}/status", adminusers.UpdateStatus)
			route.Put("/users/{user}/password", adminusers.ResetPassword)
		})
	})

	// Halaman tidak ditemukan
	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
