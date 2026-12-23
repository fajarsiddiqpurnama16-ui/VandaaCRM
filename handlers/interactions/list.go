package interactions

import (
	"strconv"
	"strings"
	"time"

	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

const perPage = 15

type listRow struct {
	ID                     int64      `json:"id"`
	CustomerID             int64      `json:"customer_id"`
	CustomerName           string     `json:"customer_name"`
	CustomerPhone          string     `json:"customer_phone"`
	CustomerEmail          string     `json:"customer_email"`
	CustomerSocialPlatform *string    `json:"customer_social_platform"`
	CustomerSocialProfile  *string    `json:"customer_social_profile"`
	Type                   string     `json:"type"`
	Note                   string     `json:"note"`
	FollowUpAt             *date.Date `json:"follow_up_at"`
	FollowUpCompletedAt    *time.Time `json:"follow_up_completed_at"`
	CreatedAt              time.Time  `json:"created_at"`
}

type listPage struct {
	Data        []listRow `json:"data"`
	CurrentPage int       `json:"current_page"`
	LastPage    int       `json:"last_page"`
	PerPage     int       `json:"per_page"`
	From        int       `json:"from"`
	To          int       `json:"to"`
	Total       int       `json:"total"`
}

type customerContact struct {
	ID             int64
	Name           string
	Phone          string
	Email          string
	SocialPlatform *string
	SocialProfile  *string
}

type customerOption struct {
	ID   int64  `json:"id"`
	Name string `json:"name"`
}

func unique(ids []int64) []int64 {
	seen := make(map[int64]struct{}, len(ids))
	out := make([]int64, 0, len(ids))

	for _, id := range ids {
		if _, ok := seen[id]; ok {
			continue
		}
		seen[id] = struct{}{}
		out = append(out, id)
	}

	return out
}

func List(r *web.Request) *web.Response {
	params := r.URL.Query()
	search := strings.TrimSpace(params.Get("search"))
	kind := params.Get("type")

	current, _ := strconv.Atoi(params.Get("page"))
	if current < 1 {
		current = 1
	}

	// Query dasar: filter jenis kontak.
	base := db.Table("interactions")
	if kind != "" {
		base = base.Where("type", "=", kind)
	}

	// Pencarian: cocok di isi catatan ATAU nama pelanggan.
	if search != "" {
		pattern := "%" + search + "%"

		matched, err := base.Where("note", "like", pattern).Pluck[int64](r, "id")
		if err != nil {
			return web.Fail(err)
		}

		customerIDs, err := db.Table("customers").Where("name", "like", pattern).Pluck[int64](r, "id")
		if err != nil {
			return web.Fail(err)
		}

		if len(customerIDs) > 0 {
			byName, err := base.WhereIn("customer_id", customerIDs).Pluck[int64](r, "id")
			if err != nil {
				return web.Fail(err)
			}
			matched = append(matched, byName...)
		}

		matched = unique(matched)
		if len(matched) == 0 {
			matched = []int64{0} // tidak ada hasil
		}

		base = base.WhereIn("id", matched)
	}

	ids, err := base.OrderByDesc("id").Pluck[int64](r, "id")
	if err != nil {
		return web.Fail(err)
	}

	// Pagination dihitung sendiri dari daftar id.
	total := len(ids)
	lastPage := max(1, (total+perPage-1)/perPage)
	current = min(current, lastPage)

	start := (current - 1) * perPage
	end := min(start+perPage, total)
	pageIDs := ids[start:end]

	rows := make([]listRow, 0, len(pageIDs))

	if len(pageIDs) > 0 {
		items, err := model.Query[models.Interaction]().
			WhereIn("id", pageIDs).
			Latest("id").
			Get(r)
		if err != nil {
			return web.Fail(err)
		}

		customerIDs := make([]int64, 0, len(items))
		for _, it := range items {
			customerIDs = append(customerIDs, it.CustomerID)
		}

		contacts, err := db.Table("customers").
			WhereIn("id", unique(customerIDs)).
			Select("id", "name", "phone", "email", "social_platform", "social_profile").
			Get[customerContact](r)
		if err != nil {
			return web.Fail(err)
		}

		contactByID := make(map[int64]customerContact, len(contacts))
		for _, contact := range contacts {
			contactByID[contact.ID] = contact
		}

		for _, it := range items {
			contact := contactByID[it.CustomerID]
			rows = append(rows, listRow{
				ID:                     it.ID,
				CustomerID:             it.CustomerID,
				CustomerName:           contact.Name,
				CustomerPhone:          contact.Phone,
				CustomerEmail:          contact.Email,
				CustomerSocialPlatform: contact.SocialPlatform,
				CustomerSocialProfile:  contact.SocialProfile,
				Type:                   it.Type,
				Note:                   it.Note,
				FollowUpAt:             it.FollowUpAt,
				FollowUpCompletedAt:    it.FollowUpCompletedAt,
				CreatedAt:              it.CreatedAt,
			})
		}
	}

	customers, err := db.Table("customers").
		Select("id", "name").
		OrderBy("name").
		Get[customerOption](r)
	if err != nil {
		return web.Fail(err)
	}

	from := 0
	if total > 0 {
		from = start + 1
	}

	return inertia.Render("Interactions/Index", inertia.Props{
		"interactions": listPage{
			Data:        rows,
			CurrentPage: current,
			LastPage:    lastPage,
			PerPage:     perPage,
			From:        from,
			To:          end,
			Total:       total,
		},
		"search":    search,
		"kind":      kind,
		"customers": customers,
	})
}
