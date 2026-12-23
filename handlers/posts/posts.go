package posts

import (
	"go.laravel.com/db"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type NewPost struct {
	Title   string `json:"title"`
	Content string `json:"content"`
}

func (f *NewPost) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Title, rule.Required, rule.Max(255)),
		rule.Field(&f.Content, rule.Required),
	)
}

type EditPost struct {
	Title   string `json:"title"`
	Content string `json:"content"`
}

func (f *EditPost) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Title, rule.Required, rule.Max(255)),
		rule.Field(&f.Content, rule.Required),
	)
}

func Index(r *web.Request) *web.Response {
	posts, err := model.Query[models.Post]().Get(r)
	if err != nil {
		return web.Fail(err)
	}
	return web.JSON(posts)
}

func Show(r *web.Request) *web.Response {
	post, err := model.Find[models.Post](r, r.PathValue("post"))
	if err != nil {
		return web.Fail(err)
	}
	return web.JSON(post)
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[NewPost]()
	if err != nil {
		return web.Fail(err)
	}

	post := models.Post{Title: form.Title, Content: form.Content}
	if err := model.Create(r, &post); err != nil {
		return web.Fail(err)
	}
	return web.JSON(post)
}

func Update(r *web.Request) *web.Response {
	form, err := r.Validate[EditPost]()
	if err != nil {
		return web.Fail(err)
	}

	post, err := model.Find[models.Post](r, r.PathValue("post"))
	if err != nil {
		return web.Fail(err)
	}

	if err := model.Update(r, &post, db.Values{
		"title":   form.Title,
		"content": form.Content,
	}); err != nil {
		return web.Fail(err)
	}
	return web.JSON(post)
}

func Destroy(r *web.Request) *web.Response {
	post, err := model.Find[models.Post](r, r.PathValue("post"))
	if err != nil {
		return web.Fail(err)
	}

	if err := model.Delete(r, &post); err != nil {
		return web.Fail(err)
	}
	return web.JSON(map[string]string{"message": "Post dihapus"})
}
