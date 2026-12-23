package interactions

import (
	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type InteractionForm struct {
	Type             string     `json:"type"`
	Note             string     `json:"note"`
	FollowUpAt       *date.Date `json:"follow_up_at"`
	FollowUpComplete *bool      `json:"follow_up_completed"`
}

type StoreInteractionForm struct {
	CustomerID int64      `json:"customer_id"`
	Type       string     `json:"type"`
	Note       string     `json:"note"`
	FollowUpAt *date.Date `json:"follow_up_at"`
}

func (f *InteractionForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Type, rule.Required, rule.In("telepon", "chat", "bertemu", "email", "lainnya")),
		rule.Field(&f.Note, rule.Required, rule.Max(2000)),
		rule.Field(&f.FollowUpAt, rule.Date),
	)
}

func (f *StoreInteractionForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.CustomerID, rule.Required, model.Exists[models.Customer]()),
		rule.Field(&f.Type, rule.Required, rule.In("telepon", "chat", "bertemu", "email", "lainnya")),
		rule.Field(&f.Note, rule.Required, rule.Max(2000)),
		rule.Field(&f.FollowUpAt, rule.Date),
	)
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[StoreInteractionForm]()
	if err != nil {
		return web.Fail(err)
	}

	interaction := models.Interaction{
		CustomerID: form.CustomerID,
		Type:       form.Type,
		Note:       form.Note,
		FollowUpAt: form.FollowUpAt,
	}
	if err := model.Create(r, &interaction); err != nil {
		return web.Fail(err)
	}
	return web.Back()
}

func Add(r *web.Request) *web.Response {
	form, err := r.Validate[InteractionForm]()
	if err != nil {
		return web.Fail(err)
	}

	customer, err := model.Find[models.Customer](r, r.PathValue("customer"))
	if err != nil {
		return web.Fail(err)
	}

	interaction := models.Interaction{
		CustomerID: customer.ID,
		Type:       form.Type,
		Note:       form.Note,
		FollowUpAt: form.FollowUpAt,
	}
	if err := model.Create(r, &interaction); err != nil {
		return web.Fail(err)
	}
	return web.Back()
}

func Update(r *web.Request) *web.Response {
	form, err := r.Validate[InteractionForm]()
	if err != nil {
		return web.Fail(err)
	}

	interaction, err := model.Find[models.Interaction](r, r.PathValue("interaction"))
	if err != nil {
		return web.Fail(err)
	}

	values := db.Values{
		"type":         form.Type,
		"note":         form.Note,
		"follow_up_at": form.FollowUpAt,
	}
	if !sameFollowUpDate(interaction.FollowUpAt, form.FollowUpAt) {
		values["follow_up_completed_at"] = nil
	}
	if form.FollowUpComplete != nil {
		if *form.FollowUpComplete {
			if form.FollowUpAt == nil {
				return web.Invalid("follow_up_completed", "Tambahkan tanggal follow-up sebelum menandai selesai.")
			}
			completedAt := date.Now(r)
			values["follow_up_completed_at"] = &completedAt
		} else {
			values["follow_up_completed_at"] = nil
		}
	}

	if err := model.Update(r, &interaction, values); err != nil {
		return web.Fail(err)
	}
	return web.Back()
}

func sameFollowUpDate(left, right *date.Date) bool {
	if left == nil || right == nil {
		return left == right
	}

	return *left == *right
}

func Remove(r *web.Request) *web.Response {
	interaction, err := model.Find[models.Interaction](r, r.PathValue("interaction"))
	if err != nil {
		return web.Fail(err)
	}

	if err := model.Delete(r, &interaction); err != nil {
		return web.Fail(err)
	}
	return web.Back()
}
