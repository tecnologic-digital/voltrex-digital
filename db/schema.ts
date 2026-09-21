import {sql} from 'drizzle-orm';
import {sqliteTable,text,integer,index,check} from 'drizzle-orm/sqlite-core';
export const products=sqliteTable('products',{id:text('id').primaryKey(),slug:text('slug').notNull().unique(),category:text('category').notNull(),status:text('status').notNull(),stock:integer('stock').notNull(),payload:text('payload').notNull(),updatedAt:text('updated_at').notNull()},t=>[index('idx_products_status_category').on(t.status,t.category)]);
export const configuration=sqliteTable('configuration',{id:text('id').primaryKey(),payload:text('payload').notNull()});
export const ceo=sqliteTable('ceo',{id:integer('id').primaryKey(),username:text('username').notNull(),hash:text('hash').notNull(),mustChange:integer('must_change').notNull().default(1),totp:text('totp'),pendingTotp:text('pending_totp'),lastTotp:integer('last_totp').notNull().default(0)});
export const sessions=sqliteTable('sessions',{hash:text('hash').primaryKey(),expires:integer('expires').notNull()});
export const rateLimits=sqliteTable('rate_limits',{key:text('key').primaryKey(),count:integer('count').notNull(),expires:integer('expires').notNull()});
export const orders=sqliteTable('orders',{id:text('id').primaryKey(),status:text('status').notNull(),items:text('items').notNull(),payload:text('payload').notNull(),createdAt:text('created_at').notNull()},t=>[index('idx_orders_created_at').on(t.createdAt)]);
export const subscribers=sqliteTable('subscribers',{email:text('email').primaryKey(),createdAt:text('created_at').notNull()});
export const audit=sqliteTable('audit',{id:text('id').primaryKey(),action:text('action').notNull(),target:text('target').notNull(),createdAt:text('created_at').notNull()});

export const saleCommits=sqliteTable('sale_commits',{orderId:text('order_id').primaryKey(),valid:integer('valid').notNull()},t=>[check('sale_is_valid',sql`${t.valid} = 1`)]);
