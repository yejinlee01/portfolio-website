import { integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { siteDefaults } from "../lib/site-defaults";
import type { ProfileLink, ResumeEntry } from "../lib/about-content";

export const categories = sqliteTable("categories", {
  id: text("id").primaryKey(),
  nameKo: text("name_ko").notNull(),
  nameEn: text("name_en").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const projects = sqliteTable("projects", {
  id: text("id").primaryKey(),
  titleKo: text("title_ko").notNull().default(""),
  titleEn: text("title_en").notNull().default(""),
  summaryKo: text("summary_ko").notNull().default(""),
  summaryEn: text("summary_en").notNull().default(""),
  bodyKo: text("body_ko").notNull().default(""),
  bodyEn: text("body_en").notNull().default(""),
  year: text("year").notNull().default(""),
  roleKo: text("role_ko").notNull().default(""),
  roleEn: text("role_en").notNull().default(""),
  mediumKo: text("medium_ko").notNull().default(""),
  mediumEn: text("medium_en").notNull().default(""),
  locationKo: text("location_ko").notNull().default(""),
  locationEn: text("location_en").notNull().default(""),
  videoUrl: text("video_url").notNull().default(""),
  status: text("status", { enum: ["draft", "published"] }).notNull().default("draft"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const projectCategories = sqliteTable("project_categories", {
  projectId: text("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  categoryId: text("category_id").notNull().references(() => categories.id, { onDelete: "cascade" }),
}, (table) => [primaryKey({ columns: [table.projectId, table.categoryId] })]);

export const projectImages = sqliteTable("project_images", {
  id: text("id").primaryKey(),
  projectId: text("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  storageKey: text("storage_key").notNull(),
  altKo: text("alt_ko").notNull().default(""),
  altEn: text("alt_en").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const siteSettings = sqliteTable("site_settings", {
  id: text("id").primaryKey(),
  siteTitle: text("site_title").notNull().default(siteDefaults.siteTitle),
  footerKo: text("footer_ko").notNull().default(siteDefaults.footerKo),
  footerEn: text("footer_en").notNull().default(siteDefaults.footerEn),
  aboutKo: text("about_ko").notNull().default(""),
  aboutEn: text("about_en").notNull().default(""),
  contactEmail: text("contact_email").notNull().default(""),
  resumeEntries: text("resume_entries", { mode: "json" }).$type<ResumeEntry[]>().notNull().default([]),
  profileLinks: text("profile_links", { mode: "json" }).$type<ProfileLink[]>().notNull().default([]),
});
