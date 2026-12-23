package posts

import (
	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

func List(r *web.Request) *web.Response {
	search := r.URL.Query().Get("search")
	posts, err := model.Query[models.Post]().
		When(search != "", func(q *model.Builder[models.Post]) *model.Builder[models.Post] {
			return q.Where("title", "like", "%"+search+"%")
		}).
		Latest("created_at").
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Posts/Index", inertia.Props{
		"posts":  posts,
		"search": search,
	})
}

func Add(r *web.Request) *web.Response {
	form, err := r.Validate[NewPost]()
	if err != nil {
		return web.Fail(err)
	}

	post := models.Post{Title: form.Title, Content: form.Content}
	if err := model.Create(r, &post); err != nil {
		return web.Fail(err)
	}
	return web.Back()
}

func Edit(r *web.Request) *web.Response {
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
	return web.Back()
}

func Remove(r *web.Request) *web.Response {
	post, err := model.Find[models.Post](r, r.PathValue("post"))
	if err != nil {
		return web.Fail(err)
	}

	if err := model.Delete(r, &post); err != nil {
		return web.Fail(err)
	}
	return web.Back()
}

func Detail(r *web.Request) *web.Response {
	post, err := model.Find[models.Post](r, r.PathValue("post"))
	if err != nil {
		return web.Fail(err)
	}
	return inertia.Render("Posts/Show", inertia.Props{"post": post})
}
