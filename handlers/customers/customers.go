package customers

import (
	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type CustomerForm struct {
	Name           string  `json:"name"`
	Phone          string  `json:"phone"`
	Email          string  `json:"email"`
	Status         string  `json:"status"`
	BusinessName   *string `json:"business_name"`
	Address        *string `json:"address"`
	Source         *string `json:"source"`
	Notes          *string `json:"notes"`
	SocialPlatform *string `json:"social_platform"`
	SocialProfile  *string `json:"social_profile"`
}

func (f *CustomerForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(255)),
		rule.Field(&f.Phone, rule.Required, rule.Max(30)),
		rule.Field(&f.Email, rule.Max(255)),
		rule.Field(&f.Status, rule.Required),
		rule.Field(&f.BusinessName, rule.Max(255)),
		rule.Field(&f.Address, rule.Max(2000)),
		rule.Field(&f.Source, rule.Max(100)),
		rule.Field(&f.Notes, rule.Max(2000)),
		rule.Field(&f.SocialPlatform,
			rule.When(f.SocialPlatform != nil, rule.In("facebook", "instagram", "tiktok")),
			rule.When(f.SocialProfile != nil, rule.Required),
		),
		rule.Field(&f.SocialProfile,
			rule.When(f.SocialPlatform != nil, rule.Required),
			rule.Max(2048),
			rule.URLSchemes("https"),
		),
	)
}

func List(r *web.Request) *web.Response {
	search := r.URL.Query().Get("search")
	status := r.URL.Query().Get("status")

	customers, err := model.Query[models.Customer]().
		When(search != "", func(q *model.Builder[models.Customer]) *model.Builder[models.Customer] {
			return q.Where("name", "like", "%"+search+"%")
		}).
		When(status != "", func(q *model.Builder[models.Customer]) *model.Builder[models.Customer] {
			return q.Where("status", "=", status)
		}).
		Latest("id").
		Paginate(r, r.Page(10))
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Customers/Index", inertia.Props{
		"customers": customers.WithQueryString(),
		"search":    search,
		"status":    status,
	})
}

func Add(r *web.Request) *web.Response {
	form, err := r.Validate[CustomerForm]()
	if err != nil {
		return web.Fail(err)
	}

	customer := models.Customer{
		Name:           form.Name,
		Phone:          form.Phone,
		Email:          form.Email,
		Status:         form.Status,
		BusinessName:   form.BusinessName,
		Address:        form.Address,
		Source:         form.Source,
		Notes:          form.Notes,
		SocialPlatform: form.SocialPlatform,
		SocialProfile:  form.SocialProfile,
	}
	if err := model.Create(r, &customer); err != nil {
		return web.Fail(err)
	}
	return web.Back()
}

func Edit(r *web.Request) *web.Response {
	form, err := r.Validate[CustomerForm]()
	if err != nil {
		return web.Fail(err)
	}

	customer, err := model.Find[models.Customer](r, r.PathValue("customer"))
	if err != nil {
		return web.Fail(err)
	}

	if err := model.Update(r, &customer, db.Values{
		"name":            form.Name,
		"phone":           form.Phone,
		"email":           form.Email,
		"status":          form.Status,
		"business_name":   form.BusinessName,
		"address":         form.Address,
		"source":          form.Source,
		"notes":           form.Notes,
		"social_platform": form.SocialPlatform,
		"social_profile":  form.SocialProfile,
	}); err != nil {
		return web.Fail(err)
	}
	return web.Back()
}

func Remove(r *web.Request) *web.Response {
	customer, err := model.Find[models.Customer](r, r.PathValue("customer"))
	if err != nil {
		return web.Fail(err)
	}

	if err := model.Delete(r, &customer); err != nil {
		return web.Fail(err)
	}
	return web.Back()
}

func Show(r *web.Request) *web.Response {
	customer, err := model.Find[models.Customer](r, r.PathValue("customer"))
	if err != nil {
		return web.Fail(err)
	}

	interactions, err := model.Query[models.Interaction]().
		Where("customer_id", "=", customer.ID).
		Latest("id").
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Customers/Show", inertia.Props{
		"customer":     customer,
		"interactions": interactions,
	})
}
