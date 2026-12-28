import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const at = (path) => new URL(`../${path}`, import.meta.url);
const { categories, projects, settings } = JSON.parse(readFileSync(at("content/portfolio.json"), "utf8"));
const unique = (values, label) => assert.equal(new Set(values).size, values.length, `Duplicate ${label}`);
unique(projects.map((project) => project.id), "project id");
unique(projects.flatMap((project) => project.images.map((image) => image.id)), "image id");
const known = new Set(categories.map((category) => category.id));
for (const project of projects) {
  assert.ok(project.titleKo && project.titleEn, `Missing title: ${project.id}`);
  for (const id of project.categoryIds) assert.ok(known.has(id), `Unknown category in ${project.titleKo}`);
  for (const image of project.images) {
    assert.ok(image.width > 0 && image.height > 0, `Missing image size: ${image.file}`);
    for (const folder of ["copy-work", "map-thumbs", "map-thumbs-small"]) assert.ok(existsSync(at(`public/${folder}/${image.file}`)), `Missing ${folder}/${image.file}`);
  }
}
const imageIds = new Set(projects.flatMap((project) => project.images.map((image) => image.id)));
unique(settings.landingImages, "landing image");
for (const id of settings.landingImages) assert.ok(imageIds.has(id), `Unknown landing image: ${id}`);
for (const url of [...settings.profileLinks.map((link) => link.url), ...projects.map((project) => project.videoUrl).filter(Boolean)]) assert.equal(new URL(url).protocol, "https:");
console.log(`Content passed: ${projects.length} projects, ${projects.flatMap((project) => project.images).length} images.`);
