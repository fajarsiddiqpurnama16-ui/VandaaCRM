package models

import (
	"time"

	"go.laravel.com/date"
)

type Interaction struct {
	ID                  int64      `json:"id"`
	CustomerID          int64      `json:"customer_id"`
	Type                string     `json:"type"`
	Note                string     `json:"note"`
	FollowUpAt          *date.Date `json:"follow_up_at"`
	FollowUpCompletedAt *time.Time `json:"follow_up_completed_at"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}
