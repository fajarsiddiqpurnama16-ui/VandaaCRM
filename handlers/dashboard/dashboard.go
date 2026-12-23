package dashboard

import (
	"sort"
	"time"

	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

// Pelanggan aktif/prospek dianggap perlu ditindaklanjuti kalau
// kontak terakhir lebih lama dari ini, atau belum pernah dihubungi.
const followUpDays = 14

// Waktu Indonesia Barat (UTC+7), dipakai untuk batas bulan dan minggu.
var wib = time.FixedZone("WIB", 7*60*60)

type summary struct {
	Customers           int `json:"customers"`
	NewThisMonth        int `json:"new_this_month"`
	NewLastMonth        int `json:"new_last_month"`
	Interactions30d     int `json:"interactions_30d"`
	InteractionsPrev30d int `json:"interactions_prev_30d"`
	NeedsFollowUp       int `json:"needs_follow_up"`
	NeverContacted      int `json:"never_contacted"`
	FollowUpsToday      int `json:"follow_ups_today"`
	FollowUpsOverdue    int `json:"follow_ups_overdue"`
}

type statusCount struct {
	Status string `json:"status"`
	Total  int64  `json:"total"`
}

type weekBucket struct {
	Start string `json:"start"`
	Total int    `json:"total"`
}

type attentionItem struct {
	ID          int64      `json:"id"`
	Name        string     `json:"name"`
	Phone       string     `json:"phone"`
	Status      string     `json:"status"`
	LastContact *time.Time `json:"last_contact"`
	DaysSince   *int       `json:"days_since"`
	ref         time.Time
}

type recentItem struct {
	ID           int64     `json:"id"`
	CustomerID   int64     `json:"customer_id"`
	CustomerName string    `json:"customer_name"`
	Type         string    `json:"type"`
	Note         string    `json:"note"`
	CreatedAt    time.Time `json:"created_at"`
}

// Hasil query "kontak terakhir per pelanggan".
type lastContact struct {
	CustomerID int64
	LastAt     time.Time
}

func startOfWeek(t time.Time) time.Time {
	d := time.Date(t.Year(), t.Month(), t.Day(), 0, 0, 0, 0, wib)
	offset := (int(d.Weekday()) + 6) % 7 // Senin = 0

	return d.AddDate(0, 0, -offset)
}

func Show(r *web.Request) *web.Response {
	now := date.Now(r).In(wib)
	monthStart := time.Date(now.Year(), now.Month(), 1, 0, 0, 0, 0, wib)
	prevMonthStart := monthStart.AddDate(0, -1, 0)
	since30 := now.AddDate(0, 0, -30)
	since60 := now.AddDate(0, 0, -60)
	firstWeek := startOfWeek(now).AddDate(0, 0, -7*7) // 8 minggu, termasuk minggu ini

	var s summary
	var err error

	// ---- Angka ringkasan ----
	if s.Customers, err = db.Table("customers").Count(r); err != nil {
		return web.Fail(err)
	}
	if s.NewThisMonth, err = db.Table("customers").
		Where("created_at", ">=", monthStart.UTC()).Count(r); err != nil {
		return web.Fail(err)
	}
	if s.NewLastMonth, err = db.Table("customers").
		Where("created_at", ">=", prevMonthStart.UTC()).
		Where("created_at", "<", monthStart.UTC()).Count(r); err != nil {
		return web.Fail(err)
	}
	if s.Interactions30d, err = db.Table("interactions").
		Where("created_at", ">=", since30.UTC()).Count(r); err != nil {
		return web.Fail(err)
	}
	if s.InteractionsPrev30d, err = db.Table("interactions").
		Where("created_at", ">=", since60.UTC()).
		Where("created_at", "<", since30.UTC()).Count(r); err != nil {
		return web.Fail(err)
	}
	todayDate := date.TodayIn(r, wib)
	if s.FollowUpsToday, err = db.Table("interactions").
		WhereEq("follow_up_at", todayDate).
		WhereNull("follow_up_completed_at").
		Count(r); err != nil {
		return web.Fail(err)
	}
	if s.FollowUpsOverdue, err = db.Table("interactions").
		Where("follow_up_at", "<", todayDate).
		WhereNull("follow_up_completed_at").
		Count(r); err != nil {
		return web.Fail(err)
	}

	// ---- Komposisi status ----
	statusRows, err := db.Table("customers").
		Select("status").
		SelectRaw("count(*) as total").
		GroupBy("status").
		Get[statusCount](r)
	if err != nil {
		return web.Fail(err)
	}
	counts := map[string]int64{}
	for _, row := range statusRows {
		counts[row.Status] = row.Total
	}
	byStatus := []statusCount{
		{Status: "prospek", Total: counts["prospek"]},
		{Status: "aktif", Total: counts["aktif"]},
		{Status: "nonaktif", Total: counts["nonaktif"]},
	}

	// ---- Interaksi per minggu (8 minggu terakhir) ----
	weekly := make([]weekBucket, 8)
	for i := range weekly {
		weekly[i].Start = firstWeek.AddDate(0, 0, 7*i).Format("2006-01-02")
	}
	times, err := db.Table("interactions").
		Where("created_at", ">=", firstWeek.UTC()).
		Pluck[time.Time](r, "created_at")
	if err != nil {
		return web.Fail(err)
	}
	for _, t := range times {
		idx := int(startOfWeek(t.In(wib)).Sub(firstWeek).Hours()/24) / 7
		if idx >= 0 && idx < len(weekly) {
			weekly[idx].Total++
		}
	}

	// ---- Pelanggan yang perlu ditindaklanjuti ----
	customers, err := model.Query[models.Customer]().Get(r)
	if err != nil {
		return web.Fail(err)
	}
	lasts, err := db.Table("interactions").
		Select("customer_id").
		SelectRaw("max(created_at) as last_at").
		GroupBy("customer_id").
		Get[lastContact](r)
	if err != nil {
		return web.Fail(err)
	}
	lastBy := map[int64]time.Time{}
	for _, l := range lasts {
		lastBy[l.CustomerID] = l.LastAt
	}

	names := map[int64]string{}
	cutoff := now.AddDate(0, 0, -followUpDays)
	attention := make([]attentionItem, 0)

	for _, c := range customers {
		names[c.ID] = c.Name
		if c.Status == "nonaktif" {
			continue
		}

		last, contacted := lastBy[c.ID]
		switch {
		case !contacted:
			s.NeverContacted++
			attention = append(attention, attentionItem{
				ID: c.ID, Name: c.Name, Phone: c.Phone, Status: c.Status,
				ref: c.CreatedAt,
			})
		case last.Before(cutoff):
			days := int(now.Sub(last).Hours() / 24)
			attention = append(attention, attentionItem{
				ID: c.ID, Name: c.Name, Phone: c.Phone, Status: c.Status,
				LastContact: &last, DaysSince: &days,
				ref: last,
			})
		}
	}

	s.NeedsFollowUp = len(attention)
	sort.Slice(attention, func(i, j int) bool {
		return attention[i].ref.Before(attention[j].ref)
	})
	if len(attention) > 6 {
		attention = attention[:6]
	}

	// ---- Aktivitas terbaru ----
	latest, err := model.Query[models.Interaction]().Latest("id").Limit(5).Get(r)
	if err != nil {
		return web.Fail(err)
	}
	recent := make([]recentItem, 0, len(latest))
	for _, it := range latest {
		recent = append(recent, recentItem{
			ID: it.ID, CustomerID: it.CustomerID, CustomerName: names[it.CustomerID],
			Type: it.Type, Note: it.Note, CreatedAt: it.CreatedAt,
		})
	}

	return inertia.Render("Dashboard", inertia.Props{
		"stats":          s,
		"by_status":      byStatus,
		"weekly":         weekly,
		"attention":      attention,
		"recent":         recent,
		"follow_up_days": followUpDays,
	})
}
