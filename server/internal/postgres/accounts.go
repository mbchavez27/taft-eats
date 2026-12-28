package postgres

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"

	"github.com/mbchavez27/taft-eats/server/internal/app"
	"github.com/mbchavez27/taft-eats/server/internal/domain/account"
	"github.com/mbchavez27/taft-eats/server/internal/postgres/db"
)

// How Postgres names two rows that can't both exist.
const uniqueViolation = "23505"

// AddAccount gives the new id, or app.ErrEmailTaken. The database decides, so two people at once can't get the same email.
func (s *Store) AddAccount(ctx context.Context, name, email, passwordHash string) (string, error) {
	id, err := s.queries.AddAccount(ctx, db.AddAccountParams{Name: name, Email: email, PasswordHash: &passwordHash})
	var refusal *pgconn.PgError
	if errors.As(err, &refusal) && refusal.Code == uniqueViolation && refusal.ConstraintName == "accounts_email" {
		return "", app.ErrEmailTaken
	}
	if err != nil {
		return "", fmt.Errorf("add account: %w", err)
	}
	return id.String(), nil
}

// FindPassword gives the hash for an email, however they type it.
func (s *Store) FindPassword(ctx context.Context, email string) (id, passwordHash string, err error) {
	row, err := s.queries.FindPassword(ctx, email)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", "", app.ErrNotFound
	}
	if err != nil {
		return "", "", fmt.Errorf("find password: %w", err)
	}
	return row.ID.String(), textOf(row.PasswordHash), nil
}

// AddSession also drops the ones that are over, so they don't pile up. It gives app.ErrBlocked for someone who is blocked.
func (s *Store) AddSession(ctx context.Context, tokenHash []byte, accountID string, now, expiresAt time.Time) error {
	id, err := uuid.Parse(accountID)
	if err != nil {
		return fmt.Errorf("add session: %w", err)
	}
	if err := s.queries.DeleteExpiredSessions(ctx, now); err != nil {
		return fmt.Errorf("drop old sessions: %w", err)
	}
	added, err := s.queries.AddSession(ctx, db.AddSessionParams{TokenHash: tokenHash, AccountID: id, ExpiresAt: expiresAt})
	if err != nil {
		return fmt.Errorf("add session: %w", err)
	}
	if added == 0 {
		return app.ErrBlocked
	}
	return nil
}

// FindAccountOfSession gives app.ErrNotFound when the session is over.
func (s *Store) FindAccountOfSession(ctx context.Context, tokenHash []byte, now time.Time) (app.Account, error) {
	row, err := s.queries.FindAccountOfSession(ctx, db.FindAccountOfSessionParams{TokenHash: tokenHash, Now: now})
	if errors.Is(err, pgx.ErrNoRows) {
		return app.Account{}, app.ErrNotFound
	}
	if err != nil {
		return app.Account{}, fmt.Errorf("find account of session: %w", err)
	}
	found := app.Account{ID: row.ID.String(), Name: row.Name, Email: row.Email, Method: "Email", Bio: textOf(row.Bio)}
	if row.GoogleSubject != nil {
		found.Method = "Google"
	}
	if row.EmailConfirmedAt != nil {
		found.School = account.SchoolBadge(row.Email)
	}
	return found, nil
}

// DeleteSession is fine with one that is already gone.
func (s *Store) DeleteSession(ctx context.Context, tokenHash []byte) error {
	if err := s.queries.DeleteSession(ctx, tokenHash); err != nil {
		return fmt.Errorf("delete session: %w", err)
	}
	return nil
}

// UpdateProfile changes the name everywhere, because reviews only know who wrote them.
func (s *Store) UpdateProfile(ctx context.Context, accountID, name, bio string) error {
	id, err := uuid.Parse(accountID)
	if err != nil {
		return fmt.Errorf("update profile: %w", err)
	}
	if err := s.queries.UpdateProfile(ctx, db.UpdateProfileParams{ID: id, Name: name, Bio: nullable(bio)}); err != nil {
		return fmt.Errorf("update profile: %w", err)
	}
	return nil
}

// ChangePassword does both or neither, so an old session can never outlive the old password.
func (s *Store) ChangePassword(ctx context.Context, accountID, passwordHash string, keptTokenHash []byte) error {
	id, err := uuid.Parse(accountID)
	if err != nil {
		return fmt.Errorf("change password: %w", err)
	}
	err = pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		queries := s.queries.WithTx(tx)
		if err := queries.UpdatePassword(ctx, db.UpdatePasswordParams{ID: id, PasswordHash: &passwordHash}); err != nil {
			return err
		}
		return queries.DeleteOtherSessions(ctx, db.DeleteOtherSessionsParams{AccountID: id, TokenHash: keptTokenHash})
	})
	if err != nil {
		return fmt.Errorf("change password: %w", err)
	}
	return nil
}

// SampleStudent gives the id of Kai, and adds them the first time.
func (s *Store) SampleStudent(ctx context.Context) (string, error) {
	subject := "sample-student"
	if err := s.queries.AddSampleStudent(ctx, db.AddSampleStudentParams{Name: "Kai M.", Email: "kai@dlsu.edu.ph", GoogleSubject: &subject}); err != nil {
		return "", fmt.Errorf("add sample student: %w", err)
	}
	id, err := s.queries.FindAccountOfGoogle(ctx, &subject)
	if err != nil {
		return "", fmt.Errorf("find sample student: %w", err)
	}
	return id.String(), nil
}
