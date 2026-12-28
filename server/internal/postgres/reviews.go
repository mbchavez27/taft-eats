package postgres

import (
	"context"
	"errors"
	"fmt"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"

	"github.com/mbchavez27/taft-eats/server/internal/app"
	"github.com/mbchavez27/taft-eats/server/internal/domain/account"
	"github.com/mbchavez27/taft-eats/server/internal/postgres/db"
)

// ListReviews gives the reviews of one place, newest first, or app.ErrNotFound when there is no such place.
func (s *Store) ListReviews(ctx context.Context, restaurantID string) ([]app.Review, error) {
	exists, err := s.queries.RestaurantExists(ctx, restaurantID)
	if err != nil {
		return nil, fmt.Errorf("find the place of reviews: %w", err)
	}
	if !exists {
		return nil, app.ErrNotFound
	}
	rows, err := s.queries.ListReviewsOfRestaurant(ctx, restaurantID)
	if err != nil {
		return nil, fmt.Errorf("list reviews of a place: %w", err)
	}
	reviews := make([]app.Review, len(rows))
	for i, row := range rows {
		reviews[i] = reviewFrom(row)
	}
	return reviews, nil
}

// FindStudent gives what everyone may see of a person, or app.ErrNotFound.
func (s *Store) FindStudent(ctx context.Context, id string) (app.Student, error) {
	studentID, err := uuid.Parse(id)
	if err != nil {
		return app.Student{}, app.ErrNotFound
	}
	row, err := s.queries.FindStudent(ctx, studentID)
	if errors.Is(err, pgx.ErrNoRows) {
		return app.Student{}, app.ErrNotFound
	}
	if err != nil {
		return app.Student{}, fmt.Errorf("find student: %w", err)
	}
	rows, err := s.queries.ListReviewsOfStudent(ctx, studentID)
	if err != nil {
		return app.Student{}, fmt.Errorf("list reviews of a student: %w", err)
	}

	student := app.Student{ID: row.ID.String(), Name: row.Name, Bio: textOf(row.Bio), Reviews: make([]app.Review, len(rows))}
	// The email goes no further than here.
	if row.EmailConfirmedAt != nil {
		student.School = account.SchoolBadge(row.Email)
	}
	for i, review := range rows {
		student.Reviews[i] = reviewFrom(db.ListReviewsOfRestaurantRow(review))
	}
	return student, nil
}

func reviewFrom(row db.ListReviewsOfRestaurantRow) app.Review {
	return app.Review{
		ID:           row.ID.String(),
		RestaurantID: row.RestaurantID,
		AuthorID:     row.AuthorID.String(),
		Author:       row.Author,
		Stars:        int(row.Stars),
		Text:         row.Text,
		Date:         row.Date,
	}
}
