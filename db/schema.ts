import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'
export const enquiries = sqliteTable('enquiries',{
 id:integer('id').primaryKey({autoIncrement:true}),
 name:text('name').notNull(),email:text('email').notNull(),role:text('role').notNull(),
 message:text('message').notNull(),receivedAt:text('received_at').notNull()
})
