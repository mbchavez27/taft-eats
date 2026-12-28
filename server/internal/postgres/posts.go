package postgres

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"

	"github.com/mbchavez27/taft-eats/server/internal/app"
	"github.com/mbchavez27/taft-eats/server/internal/domain/restaurant"
	"github.com/mbchavez27/taft-eats/server/internal/postgres/db"
)

// SaveReview replaces what the person wrote there before, or adds it when mayAdd agrees.
func (s *Store) SaveReview(ctx context.Context, review app.NewReview, now, since time.Time, mayAdd func(postedToday int) error) error {
	return s.post(ctx, review.AuthorID, review.RestaurantID, func(queries *db.Queries, author uuid.UUID, _ bool) error {
		stars := int16(review.Stars)
		edited, err := queries.EditReview(ctx, db.EditReviewParams{RestaurantID: review.RestaurantID, AuthorID: author, Stars: stars, Text: review.Text, Now: now})
		if err != nil {
			return fmt.Errorf("edit review: %w", err)
		}
		if edited > 0 {
			return nil
		}
		postedToday, err := queries.CountNewReviews(ctx, db.CountNewReviewsParams{AuthorID: author, Since: since})
		if err != nil {
			return fmt.Errorf("count new reviews: %w", err)
		}
		if err := mayAdd(int(postedToday)); err != nil {
			return err
		}
		if err := queries.AddReview(ctx, db.AddReviewParams{RestaurantID: review.RestaurantID, AuthorID: author, Stars: stars, Text: review.Text, CreatedAt: now}); err != nil {
			return fmt.Errorf("add review: %w", err)
		}
		return nil
	})
}

// AddDish puts what is decided at the end of its group, or a new group at the end of the menu.
func (s *Store) AddDish(ctx context.Context, accountID, restaurantID string, now, since time.Time, decide func(app.MenuMoment) (restaurant.Dish, error)) error {
	return s.post(ctx, accountID, restaurantID, func(queries *db.Queries, person uuid.UUID, isClaimed bool) error {
		addedToday, err := queries.CountAddedDishes(ctx, db.CountAddedDishesParams{AccountID: person, Since: since})
		if err != nil {
			return fmt.Errorf("count added dishes: %w", err)
		}
		dishes, err := queries.ListDishes(ctx, &restaurantID)
		if err != nil {
			return fmt.Errorf("list dishes: %w", err)
		}
		dish, err := decide(app.MenuMoment{IsClaimed: isClaimed, Menu: menuOf(dishes), AddedToday: int(addedToday)})
		if err != nil {
			return err
		}
		group, err := openGroup(ctx, queries, restaurantID, dish.Group)
		if err != nil {
			return err
		}
		err = queries.AddDish(ctx, db.AddDishParams{
			GroupID: group, Name: dish.Name, Price: int32(dish.Price), Description: nullable(dish.Description), AddedAt: now, AddedBy: person,
		})
		if err != nil {
			return fmt.Errorf("add dish: %w", err)
		}
		return nil
	})
}

// ListPosts gives everything one person added, newest first.
func (s *Store) ListPosts(ctx context.Context, accountID string) (app.Posts, error) {
	id, err := uuid.Parse(accountID)
	if err != nil {
		return app.Posts{}, fmt.Errorf("list posts: %w", err)
	}
	reviews, err := s.queries.ListReviewsOfStudent(ctx, id)
	if err != nil {
		return app.Posts{}, fmt.Errorf("list reviews of a student: %w", err)
	}
	dishes, err := s.queries.ListDishesOfStudent(ctx, id)
	if err != nil {
		return app.Posts{}, fmt.Errorf("list dishes of a student: %w", err)
	}
	restaurants, err := s.queries.ListRestaurantsOfStudent(ctx, id)
	if err != nil {
		return app.Posts{}, fmt.Errorf("list restaurants of a student: %w", err)
	}
	posts := app.Posts{Restaurants: restaurants, Reviews: make([]app.Review, len(reviews)), Dishes: make([]app.AddedDish, len(dishes))}
	for i, review := range reviews {
		posts.Reviews[i] = reviewFrom(db.ListReviewsOfRestaurantRow(review))
	}
	for i, dish := range dishes {
		posts.Dishes[i] = app.AddedDish{
			RestaurantID: dish.RestaurantID, Group: dish.GroupName,
			Item: app.MenuItem{Name: dish.Name, Price: int(dish.Price), Description: textOf(dish.Description)},
		}
	}
	return posts, nil
}

// post saves everything or nothing, while nobody else can post as this person or change this place. Always the
// person first, or two of these could wait for each other forever.
func (s *Store) post(ctx context.Context, accountID, restaurantID string, save func(queries *db.Queries, person uuid.UUID, isClaimed bool) error) error {
	person, err := uuid.Parse(accountID)
	if err != nil {
		return fmt.Errorf("post: %w", err)
	}
	return pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		queries := s.queries.WithTx(tx)
		if err := queries.LockAccount(ctx, person); err != nil {
			return fmt.Errorf("lock account: %w", err)
		}
		isClaimed, err := queries.LockRestaurant(ctx, restaurantID)
		if errors.Is(err, pgx.ErrNoRows) {
			return app.ErrNotFound
		}
		if err != nil {
			return fmt.Errorf("lock restaurant: %w", err)
		}
		return save(queries, person, isClaimed)
	})
}

func openGroup(ctx context.Context, queries *db.Queries, restaurantID, name string) (int64, error) {
	id, err := queries.FindMenuGroup(ctx, db.FindMenuGroupParams{RestaurantID: restaurantID, Name: name})
	if errors.Is(err, pgx.ErrNoRows) {
		id, err = queries.AddLastMenuGroup(ctx, db.AddLastMenuGroupParams{RestaurantID: restaurantID, Name: name})
	}
	if err != nil {
		return 0, fmt.Errorf("open menu group: %w", err)
	}
	return id, nil
}

// menuOf expects the dishes sorted by group.
func menuOf(dishes []db.ListDishesRow) []restaurant.MenuGroup {
	var menu []restaurant.MenuGroup
	for _, dish := range dishes {
		if len(menu) == 0 || menu[len(menu)-1].Name != dish.GroupName {
			menu = append(menu, restaurant.MenuGroup{Name: dish.GroupName})
		}
		group := &menu[len(menu)-1]
		group.Dishes = append(group.Dishes, dish.Name)
	}
	return menu
}
