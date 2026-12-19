---
name: parent-child-delete
description: Apply prevent vs detach vs history rules when deleting a parent that has children. Soft-delete does not run PostgreSQL ON DELETE. Use for every feature service delete() that has related records.
---


# Skill: Parent–Child Delete

## When to Use

- Adding or changing a feature `*Service.delete()` method
- A parent has owned children, shared references, join rows, or historical rows (orders, snapshots)
- Deciding whether delete should be blocked or leave related rows

Do **not** put this policy in `softDelete()`, model hooks, or relation metadata. Keep prevent vs history in the feature service inside `Database.transaction`. Use the ORM only to **ask** whether related rows exist.

## Why services, not auto-delete

PostgreSQL `ON DELETE CASCADE` / `RESTRICT` only runs on hard `DELETE`. `softDelete()` sets `deleted_at` and leaves children live.

Prevent errors must be localized with `this.context.i18n.t(...)`.

## Rules

| Relationship | Policy | What to do in `delete()` |
| --- | --- | --- |
| Owned or related children | **Prevent** | If any child rows exist, `throw new BadRequestError` with `Cannot_Delete_*_Message`. Do not cascade. |
| Join / grouping | **Detach** | Soft-delete the parent. Leave the other entity. Optional: soft-delete join rows. |
| Orders / snapshots | **History** | Allow catalog delete. Never cascade-delete order lines. |

Do not infer policy from FK `onDelete` in migrations. Do not cascade children from `delete()`.

## Checking related rows

Instance helper on `BaseModel`:

```ts
await brand.hasRelated('products') // this brand has any products?
await brand.hasRelated()           // this brand has any child rows?
```

No-arg checks child relation types only (`hasOne`, `hasMany`, `manyToMany`, morph children, through). It skips `belongsTo` / `morphTo` so organization/thumbnail pointers do not block delete. Soft-deleted related rows are ignored.

Use no-arg only when **every** child relation on that model should **prevent** delete:

- Brand / vendor / category / option / specification / customer / policies / customer group / service — `const hasChildren = await model.hasRelated()`
- Role — named `users` only. Do not use no-arg (`permissions` is manyToMany).
- Product — named only (`skus`, `productSpecifications`, `collections`, `productQuestions`, `reviews`). Do not use no-arg (`images` and `optionValues` would block typical products).
- SKU — named `cartItems` only. Do not use no-arg (`prices` and `optionValues` would block typical SKUs).
- Location — `Address.exists` for the morph address. Do not use no-arg `hasRelated()` for `morphOne`.

Where there is no inverse relation (option values via pivot, reasons, store payment methods), use `Child.exists({ queryBuilder })`.

## Prevent

```ts
const hasChildren = await brand.hasRelated()
if (hasChildren) {
	throw new BadRequestError({
		message: this.context.i18n.t('Brands.Cannot_Delete_Brand_With_Products_Message'),
	})
}
```

Named (when no-arg would include relations that should not block):

```ts
const hasChildren =
	(await product.hasRelated('skus')) ||
	(await product.hasRelated('productSpecifications')) ||
	(await product.hasRelated('collections')) ||
	(await product.hasRelated('productQuestions')) ||
	(await product.hasRelated('reviews'))
```

No inverse relation:

```ts
const hasProducts = await Product.exists({
	queryBuilder: (query) => query.where('brandId', brand.id),
})
```

Prevent when:

- Brand / vendor / category has products, child categories, or specifications
- Option has values; option value is used by products or SKUs
- Specification has values or product specifications; specification value is used by products
- Product has SKUs, collections, product specifications, questions, or reviews
- SKU is in a cart or has on-hand inventory
- Location has an address or inventory rows
- Inventory reason is on an inventory movement
- Customer has a subscriber
- Role has users
- Customer group has customers
- Return / refund / warranty / guarantee policy is on a product
- Reason is on a customer, order, or return item
- Store payment method is on an order or payment transaction
- Service has service requests

## Detach / history / already handled

- **Detach:** collection, discount, shipping rate, tax
- **History:** order items keep `sku_snapshot`; do not touch them when deleting a product or SKU
- **Already handled:** owner user, main store language/currency, last published theme, app category with apps, draft-only orders

## i18n

Add `Cannot_Delete_*_Message` to the feature `locales/en.json` and `ar.json`. Do not invent a generic unlocalized ORM error.

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
- [ ] Policy lives in the feature service, not `softDelete()` / model hooks
- [ ] Prevent runs inside `Database.transaction`
- [ ] Prevent uses `hasRelated` / `exists` + `BadRequestError` + `i18n.t(...)`
- [ ] No-arg `hasRelated()` only when every child relation is prevent-type
- [ ] Order / snapshot rows are not deleted
- [ ] Tests cover unused delete success and prevent `400`
