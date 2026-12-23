package models

import "time"

type Customer struct {
	ID             int64     `json:"id"`
	Name           string    `json:"name"`
	Phone          string    `json:"phone"`
	Email          string    `json:"email"`
	Status         string    `json:"status"`
	BusinessName   *string   `json:"business_name"`
	Address        *string   `json:"address"`
	Source         *string   `json:"source"`
	Notes          *string   `json:"notes"`
	SocialPlatform *string   `json:"social_platform"`
	SocialProfile  *string   `json:"social_profile"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`
}
