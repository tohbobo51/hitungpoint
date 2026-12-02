import { boolean, integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core'

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').notNull().default(false),
  image: text('image'),
  role: text('role').notNull().default('user'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expiresAt').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  ipAddress: text('ipAddress'),
  userAgent: text('userAgent'),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
})

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('accountId').notNull(),
  providerId: text('providerId').notNull(),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('accessToken'),
  refreshToken: text('refreshToken'),
  idToken: text('idToken'),
  accessTokenExpiresAt: timestamp('accessTokenExpiresAt'),
  refreshTokenExpiresAt: timestamp('refreshTokenExpiresAt'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const tournamentSessions = pgTable('tournament_session', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull(),
  scope: text('scope').notNull(),
  name: text('name').notNull(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})

export const tournamentMatches = pgTable('tournament_match', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull(),
  sessionId: integer('sessionId').notNull(),
  matchNumber: integer('matchNumber').notNull(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})

export const matchTeamResults = pgTable('match_team_result', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull(),
  matchId: integer('matchId').notNull(),
  teamName: text('teamName').notNull(),
  teamKey: text('teamKey').notNull(),
  placement: integer('placement').notNull(),
  kills: integer('kills').notNull(),
  placementPoints: integer('placementPoints').notNull(),
  killPoints: integer('killPoints').notNull(),
  totalPoints: integer('totalPoints').notNull(),
})
