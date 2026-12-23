package feature_test

import (
	"fmt"
	"net/url"
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestCustomersCanAddAllowedInteractionsAndSeeThem(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	customer := models.Customer{
		Name:   "Interaction Test Customer",
		Phone:  "081234567890",
		Email:  "interaction@example.test",
		Status: "prospek",
	}
	if err := model.Create(client.Context(), &customer); err != nil {
		t.Fatal(err)
	}

	customerPath := fmt.Sprintf("/customers/%d", customer.ID)
	interactionPath := customerPath + "/interactions"
	types := []string{"telepon", "chat", "bertemu", "email", "lainnya"}

	for _, interactionType := range types {
		note := "Catatan " + interactionType
		client.ActingAs(&user).
			From(customerPath).
			Post(interactionPath, url.Values{
				"type": {interactionType},
				"note": {note},
			}).
			AssertRedirectBackWithoutErrors()

		client.AssertDatabaseHas("interactions", db.Values{
			"customer_id": customer.ID,
			"type":        interactionType,
			"note":        note,
		})
	}

	client.ActingAs(&user).
		Get(customerPath).
		AssertOK().
		AssertInertia("Customers/Show").
		AssertPropCount("interactions", len(types)).
		AssertProp("interactions.0.note", "Catatan lainnya")

	client.ActingAs(&user).
		Get("/interactions").
		AssertOK().
		AssertInertia("Interactions/Index").
		AssertPropCount("interactions.data", len(types)).
		AssertProp("interactions.data.0.customer_name", customer.Name).
		AssertProp("interactions.data.0.customer_phone", customer.Phone).
		AssertProp("interactions.data.0.customer_email", customer.Email).
		AssertProp("customers.0.name", customer.Name)
}

func TestInteractionsCanBeCreatedFromTheListAndUpdated(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	customer := models.Customer{
		Name:   "Global Interaction Customer",
		Phone:  "081234567892",
		Status: "aktif",
	}
	if err := model.Create(client.Context(), &customer); err != nil {
		t.Fatal(err)
	}

	client.ActingAs(&user).
		From("/interactions").
		Post("/interactions", url.Values{
			"customer_id":  {fmt.Sprint(customer.ID)},
			"type":         {"chat"},
			"note":         {"Catatan baru dari daftar"},
			"follow_up_at": {"2026-12-24"},
		}).
		AssertRedirectBackWithoutErrors()

	client.AssertDatabaseHas("interactions", db.Values{
		"customer_id":  customer.ID,
		"type":         "chat",
		"note":         "Catatan baru dari daftar",
		"follow_up_at": "2026-12-24",
	})

	interaction := models.Interaction{
		CustomerID: customer.ID,
		Type:       "telepon",
		Note:       "Catatan sebelum diedit",
	}
	if err := model.Create(client.Context(), &interaction); err != nil {
		t.Fatal(err)
	}

	client.ActingAs(&user).
		From("/interactions").
		Put(fmt.Sprintf("/interactions/%d", interaction.ID), url.Values{
			"type": {"email"},
			"note": {"Catatan setelah diedit"},
		}).
		AssertRedirectBackWithoutErrors()

	client.AssertDatabaseHas("interactions", db.Values{
		"id":   interaction.ID,
		"type": "email",
		"note": "Catatan setelah diedit",
	})

	client.ActingAs(&user).
		Get("/interactions").
		AssertOK().
		AssertInertia("Interactions/Index").
		AssertProp("interactions.data.0.note", "Catatan setelah diedit")
}

func TestCreatingInteractionFromTheListRejectsInvalidCustomerAndFields(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.ActingAs(&user).
		From("/interactions").
		Post("/interactions", url.Values{
			"customer_id":  {"999999"},
			"type":         {"sms"},
			"note":         {""},
			"follow_up_at": {"bukan-tanggal"},
		}).
		AssertRedirectBackWithErrors("customer_id", "type", "note", "follow_up_at")

	client.AssertDatabaseCount("interactions", 0)
}

func TestAddingInteractionRejectsUnknownTypesAndEmptyNotes(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	customer := models.Customer{
		Name:   "Invalid Interaction Test Customer",
		Phone:  "081234567891",
		Status: "prospek",
	}
	if err := model.Create(client.Context(), &customer); err != nil {
		t.Fatal(err)
	}

	customerPath := fmt.Sprintf("/customers/%d", customer.ID)
	client.ActingAs(&user).
		From(customerPath).
		Post(customerPath+"/interactions", url.Values{
			"type": {"sms"},
			"note": {""},
		}).
		AssertRedirectBackWithErrors("type", "note")

	client.AssertDatabaseCount("interactions", 0)
}
