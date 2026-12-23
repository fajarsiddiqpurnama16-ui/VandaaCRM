package feature_test

import (
	"fmt"
	"net/url"
	"testing"
	"time"

	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestCustomersCanSaveOptionalBusinessAndSocialProfileDetails(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	customer := models.Customer{
		Name:   "Optional Details Customer",
		Phone:  "081234567899",
		Status: "prospek",
	}
	if err := model.Create(client.Context(), &customer); err != nil {
		t.Fatal(err)
	}

	customerPath := fmt.Sprintf("/customers/%d", customer.ID)
	client.ActingAs(&user).
		From("/customers").
		Put(customerPath, url.Values{
			"name":            {customer.Name},
			"phone":           {customer.Phone},
			"email":           {""},
			"status":          {customer.Status},
			"business_name":   {"Vandaa Studio"},
			"address":         {"Jakarta"},
			"source":          {"Referensi"},
			"notes":           {"Hubungi setelah jam kerja"},
			"social_platform": {"instagram"},
			"social_profile":  {"https://www.instagram.com/vandaa"},
		}).
		AssertRedirectBackWithoutErrors()

	client.AssertDatabaseHas("customers", db.Values{
		"id":              customer.ID,
		"business_name":   "Vandaa Studio",
		"address":         "Jakarta",
		"source":          "Referensi",
		"notes":           "Hubungi setelah jam kerja",
		"social_platform": "instagram",
		"social_profile":  "https://www.instagram.com/vandaa",
	})

	client.ActingAs(&user).
		From("/customers").
		Put(customerPath, url.Values{
			"name":            {customer.Name},
			"phone":           {customer.Phone},
			"email":           {""},
			"status":          {customer.Status},
			"business_name":   {"Vandaa Studio"},
			"social_platform": {"instagram"},
			"social_profile":  {"http://www.instagram.com/vandaa"},
		}).
		AssertRedirectBackWithErrors("social_profile")
}

func TestDashboardShowsFollowUpCountsAndFiveRecentInteractions(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	client.TravelTo(time.Date(2026, time.December, 22, 12, 0, 0, 0, time.UTC))

	today := date.TodayIn(client.Context(), time.FixedZone("WIB", 7*60*60))
	yesterday := today.AddDays(-1)
	customer := models.Customer{
		Name:   "Follow-up Dashboard Customer",
		Phone:  "081234567898",
		Status: "aktif",
	}
	if err := model.Create(client.Context(), &customer); err != nil {
		t.Fatal(err)
	}

	dueToday := models.Interaction{
		CustomerID: customer.ID,
		Type:       "chat",
		Note:       "Follow-up hari ini",
		FollowUpAt: &today,
	}
	if err := model.Create(client.Context(), &dueToday); err != nil {
		t.Fatal(err)
	}

	overdue := models.Interaction{
		CustomerID: customer.ID,
		Type:       "telepon",
		Note:       "Follow-up terlambat",
		FollowUpAt: &yesterday,
	}
	if err := model.Create(client.Context(), &overdue); err != nil {
		t.Fatal(err)
	}

	for i := 0; i < 4; i++ {
		interaction := models.Interaction{
			CustomerID: customer.ID,
			Type:       "email",
			Note:       fmt.Sprintf("Interaksi terbaru %d", i),
		}
		if err := model.Create(client.Context(), &interaction); err != nil {
			t.Fatal(err)
		}
	}

	client.ActingAs(&user).
		Get("/dashboard").
		AssertOK().
		AssertInertia("Dashboard").
		AssertProp("stats.follow_ups_today", 1).
		AssertProp("stats.follow_ups_overdue", 1).
		AssertPropCount("recent", 5)

	client.ActingAs(&user).
		From("/interactions").
		Put(fmt.Sprintf("/interactions/%d", dueToday.ID), url.Values{
			"type":                {"chat"},
			"note":                {"Follow-up hari ini"},
			"follow_up_at":        {today.String()},
			"follow_up_completed": {"true"},
		}).
		AssertRedirectBackWithoutErrors()

	updated, err := model.Find[models.Interaction](client.Context(), dueToday.ID)
	if err != nil {
		t.Fatal(err)
	}
	if updated.FollowUpCompletedAt == nil {
		t.Fatal("expected follow-up to be marked complete")
	}

	client.ActingAs(&user).
		Get("/dashboard").
		AssertOK().
		AssertInertia("Dashboard").
		AssertProp("stats.follow_ups_today", 0).
		AssertProp("stats.follow_ups_overdue", 1)
}
